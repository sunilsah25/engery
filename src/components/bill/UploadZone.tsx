'use client';

import React, { useCallback, useState, useRef } from 'react';
import { Upload, FileText, Check, Loader2, X } from 'lucide-react';
import { extractTextFromImage, parseBillText, ParsedBill } from '@/lib/ocr';
import { formatCurrency } from '@/lib/utils';

interface UploadZoneProps {
    onBillParsed: (bill: ParsedBill) => void;
}

type UploadState = 'idle' | 'dragging' | 'processing' | 'confirming' | 'done';

export default function UploadZone({ onBillParsed }: UploadZoneProps) {
    const [state, setState] = useState<UploadState>('idle');
    const [progress, setProgress] = useState(0);
    const [parsedBill, setParsedBill] = useState<ParsedBill | null>(null);
    const [fileName, setFileName] = useState('');
    const inputRef = useRef<HTMLInputElement>(null);

    const handleFile = useCallback(async (file: File) => {
        if (!file) return;
        setFileName(file.name);
        setState('processing');
        setProgress(0);

        try {
            const text = await extractTextFromImage(file, (p) => setProgress(p));
            const bill = parseBillText(text);
            setParsedBill(bill);
            setState('confirming');
        } catch (error) {
            console.error('OCR error:', error);
            setState('idle');
        }
    }, []);

    const handleDrop = useCallback(
        (e: React.DragEvent) => {
            e.preventDefault();
            setState('idle');
            const file = e.dataTransfer.files?.[0];
            if (file) handleFile(file);
        },
        [handleFile]
    );

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        setState('dragging');
    };

    const handleDragLeave = () => setState('idle');

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) handleFile(file);
    };

    const confirmBill = () => {
        if (parsedBill) {
            onBillParsed(parsedBill);
            setState('done');
        }
    };

    const reset = () => {
        setState('idle');
        setParsedBill(null);
        setProgress(0);
        setFileName('');
    };

    return (
        <div className="glass-card p-6 animate-fade-in-up">
            <p className="caption mb-1">Scan Your Bill</p>
            <h3 className="text-lg font-semibold mb-4">Upload Electricity Bill</h3>

            {state === 'idle' || state === 'dragging' ? (
                <div
                    onDrop={handleDrop}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onClick={() => inputRef.current?.click()}
                    className="cursor-pointer rounded-2xl p-10 text-center transition-all duration-300"
                    style={{
                        border: `2px dashed ${state === 'dragging' ? 'var(--primary)' : 'var(--border)'}`,
                        background: state === 'dragging' ? 'var(--primary)08' : 'var(--muted)',
                    }}
                >
                    <Upload
                        className="w-10 h-10 mx-auto mb-3 transition-transform duration-200"
                        style={{
                            color: state === 'dragging' ? 'var(--primary)' : 'var(--muted-foreground)',
                            transform: state === 'dragging' ? 'translateY(-4px)' : 'none',
                        }}
                    />
                    <p className="font-medium text-sm mb-1">
                        {state === 'dragging' ? 'Drop your bill here!' : 'Drag & Drop Your Bill'}
                    </p>
                    <p className="text-xs" style={{ color: 'var(--muted-foreground)' }}>
                        Supports images (JPG, PNG) and PDF files
                    </p>
                    <input
                        ref={inputRef}
                        type="file"
                        accept="image/*,.pdf"
                        onChange={handleInputChange}
                        className="hidden"
                    />
                </div>
            ) : state === 'processing' ? (
                <div className="rounded-2xl p-10 text-center" style={{ background: 'var(--muted)' }}>
                    <Loader2 className="w-10 h-10 mx-auto mb-3 animate-spin" style={{ color: 'var(--primary)' }} />
                    <p className="font-medium text-sm mb-2">Scanning {fileName}...</p>
                    <div className="w-full max-w-xs mx-auto h-2 rounded-full overflow-hidden" style={{ background: 'var(--border)' }}>
                        <div
                            className="h-full rounded-full gradient-primary transition-all duration-300"
                            style={{ width: `${progress}%` }}
                        />
                    </div>
                    <p className="text-xs mt-2" style={{ color: 'var(--muted-foreground)' }}>
                        {progress}% complete
                    </p>
                </div>
            ) : state === 'confirming' && parsedBill ? (
                <div className="rounded-2xl p-6" style={{ background: 'var(--muted)' }}>
                    <div className="flex items-center gap-2 mb-4">
                        <FileText className="w-5 h-5" style={{ color: 'var(--primary)' }} />
                        <p className="font-medium text-sm">Extracted from {fileName}</p>
                    </div>

                    <div className="grid grid-cols-2 gap-3 mb-4">
                        <div className="p-3 rounded-xl" style={{ background: 'var(--card)', border: '1px solid var(--border)' }}>
                            <p className="text-xs" style={{ color: 'var(--muted-foreground)' }}>Units Consumed</p>
                            <p className="text-lg font-bold">{parsedBill.units} kWh</p>
                        </div>
                        <div className="p-3 rounded-xl" style={{ background: 'var(--card)', border: '1px solid var(--border)' }}>
                            <p className="text-xs" style={{ color: 'var(--muted-foreground)' }}>Total Amount</p>
                            <p className="text-lg font-bold">{formatCurrency(parsedBill.amount)}</p>
                        </div>
                        <div className="p-3 rounded-xl" style={{ background: 'var(--card)', border: '1px solid var(--border)' }}>
                            <p className="text-xs" style={{ color: 'var(--muted-foreground)' }}>Tariff Rate</p>
                            <p className="text-lg font-bold">₹{parsedBill.tariff}/unit</p>
                        </div>
                        <div className="p-3 rounded-xl" style={{ background: 'var(--card)', border: '1px solid var(--border)' }}>
                            <p className="text-xs" style={{ color: 'var(--muted-foreground)' }}>Billing Period</p>
                            <p className="text-sm font-bold">{parsedBill.billingPeriod}</p>
                        </div>
                    </div>

                    <div className="flex gap-2">
                        <button
                            onClick={confirmBill}
                            className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl font-medium text-sm transition-all duration-200 hover:opacity-90"
                            style={{ background: 'var(--primary)', color: 'var(--primary-foreground)' }}
                        >
                            <Check className="w-4 h-4" /> Confirm & Analyze
                        </button>
                        <button
                            onClick={reset}
                            className="px-4 py-2.5 rounded-xl text-sm transition-all duration-200"
                            style={{ background: 'var(--card)', border: '1px solid var(--border)' }}
                        >
                            <X className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            ) : state === 'done' ? (
                <div className="rounded-2xl p-10 text-center" style={{ background: 'var(--success)10' }}>
                    <div className="w-12 h-12 mx-auto mb-3 rounded-full flex items-center justify-center" style={{ background: 'var(--success)' }}>
                        <Check className="w-6 h-6 text-white" />
                    </div>
                    <p className="font-medium text-sm mb-1">Bill Analyzed Successfully!</p>
                    <p className="text-xs mb-4" style={{ color: 'var(--muted-foreground)' }}>
                        Check your dashboard for updated insights
                    </p>
                    <button
                        onClick={reset}
                        className="px-4 py-2 rounded-xl text-sm font-medium transition-all"
                        style={{ background: 'var(--muted)' }}
                    >
                        Upload Another Bill
                    </button>
                </div>
            ) : null}
        </div>
    );
}
