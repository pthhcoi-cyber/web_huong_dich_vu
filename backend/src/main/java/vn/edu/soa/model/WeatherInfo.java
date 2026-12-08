package vn.edu.soa.model;

public class WeatherInfo {
    private String city;
    private int temperatureC;
    private int humidityPercent;
    private String condition;
    private int windKmh;

    public WeatherInfo() {
    }

    public WeatherInfo(String city, int temperatureC, int humidityPercent, String condition, int windKmh) {
        this.city = city;
        this.temperatureC = temperatureC;
        this.humidityPercent = humidityPercent;
        this.condition = condition;
        this.windKmh = windKmh;
    }

    public String getCity() {
        return city;
    }

    public int getTemperatureC() {
        return temperatureC;
    }

    public int getHumidityPercent() {
        return humidityPercent;
    }

    public String getCondition() {
        return condition;
    }

    public int getWindKmh() {
        return windKmh;
    }
}
