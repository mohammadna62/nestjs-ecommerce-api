
import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class WeatherApiService {
  
  private readonly baseUrl = 'https://one-api.ir/weather';
  private readonly apiToken: string;

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {
    this.apiToken = this.configService.getOrThrow<string>(
      'WEATHER_API_TOKEN',
    );
  }

  async getCityData(city: string = 'tehran') {
    let location = this.getCityLoc(city);

    const url = `${this.baseUrl}/?token=${this.apiToken}&action=currentbylocation&lat=${location?.lat}&lon=${location?.long}`;

    try {
      const response = await firstValueFrom(this.httpService.get(url));
      const data = response.data;

      return data.result;
    } catch (error) {
      if (error instanceof Error) {
        console.error('Error fetching air quality data:', error.message);
        throw new Error('Failed to fetch air quality data');
      } else {
        console.error(error);
      }
    }
  }

  private getCityLoc(
    city: string,
  ): { lat: number; long: number } | undefined {
    const locations: Record<string, { lat: number; long: number }> = {
      arak: {
        lat: 34.09493,
        long: 49.69809,
      },
      rasht: {
        lat: 37.27611,
        long: 49.58862,
      },
      sari: {
        lat: 36.56332,
        long: 53.06009,
      },
      tabriz: {
        lat: 38.08,
        long: 46.2919,
      },
      urmia: {
        lat: 37.55274,
        long: 45.07605,
      },
      kermanshah: {
        lat: 34.31417,
        long: 47.065,
      },
      ahvaz: {
        lat: 31.31901,
        long: 48.6842,
      },
      shiraz: {
        lat: 29.61031,
        long: 52.53113,
      },
      kerman: {
        lat: 30.28321,
        long: 57.07879,
      },
      mashhad: {
        lat: 36.29807,
        long: 59.60567,
      },
      isfahan: {
        lat: 32.661343,
        long: 51.680374,
      },
      zahedan: {
        lat: 29.4963,
        long: 60.8629,
      },
      sanandaj: {
        lat: 35.31495,
        long: 46.99883,
      },
      hamadan: {
        lat: 34.79922,
        long: 48.51456,
      },
      shahrekord: {
        lat: 32.32612,
        long: 50.8572,
      },
      khorramabad: {
        lat: 33.48778,
        long: 48.35583,
      },
      ilam: {
        lat: 33.6374,
        long: 46.4227,
      },
      yasuj: {
        lat: 30.66824,
        long: 51.58796,
      },
      bushehr: {
        lat: 28.96887,
        long: 50.83657,
      },
      zanjan: {
        lat: 36.67642,
        long: 48.49628,
      },
      semnan: {
        lat: 35.57691,
        long: 53.39205,
      },
      yazd: {
        lat: 31.89722,
        long: 54.3675,
      },
      bandar_abbas: {
        lat: 27.1865,
        long: 56.2808,
      },
      tehran: {
        lat: 35.669247,
        long: 51.390703,
      },
      ardabil: {
        lat: 38.2498,
        long: 48.2933,
      },
      qom: {
        lat: 34.6401,
        long: 50.8764,
      },
      qazvin: {
        lat: 36.26877,
        long: 50.0041,
      },
      gorgan: {
        lat: 36.8427,
        long: 54.44391,
      },
      bojnord: {
        lat: 37.47473,
        long: 57.32903,
      },
      birjand: {
        lat: 32.86628,
        long: 59.22114,
      },
      karaj: {
        lat: 35.83266,
        long: 50.99155,
      },
    };

    return locations[city.trim().toLowerCase()];
  }
}
