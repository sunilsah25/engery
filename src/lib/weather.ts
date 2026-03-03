export interface WeatherData {
    temperature: number;
    humidity: number;
    description: string;
    icon: string;
    city: string;
    feelsLike: number;
    tempMin: number;
    tempMax: number;
}

export async function fetchWeather(city: string = 'Mumbai'): Promise<WeatherData> {
    const apiKey = process.env.NEXT_PUBLIC_OPENWEATHER_API_KEY;

    if (!apiKey) {
        // Return demo data when no API key is set
        return getDemoWeatherData(city);
    }

    try {
        const res = await fetch(
            `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`
        );

        if (!res.ok) return getDemoWeatherData(city);

        const data = await res.json();
        return {
            temperature: Math.round(data.main.temp),
            humidity: data.main.humidity,
            description: data.weather[0].description,
            icon: data.weather[0].icon,
            city: data.name,
            feelsLike: Math.round(data.main.feels_like),
            tempMin: Math.round(data.main.temp_min),
            tempMax: Math.round(data.main.temp_max),
        };
    } catch {
        return getDemoWeatherData(city);
    }
}

function getDemoWeatherData(city: string): WeatherData {
    return {
        temperature: 34,
        humidity: 62,
        description: 'partly cloudy',
        icon: '02d',
        city,
        feelsLike: 38,
        tempMin: 28,
        tempMax: 36,
    };
}
