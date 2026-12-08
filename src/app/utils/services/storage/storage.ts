import {Service} from '@angular/core';
import {Preferences} from '@capacitor/preferences';

@Service()
export class Storage {

  public async set(key: string, data: any) {
    await Preferences.set({
      key: key,
      value: JSON.stringify(data)
    });
  }

  public async get<T = any>(key: string): Promise<T | null> {
    const data = await Preferences.get({key: key});

    if (data.value) {
      return JSON.parse(data.value) as T;
    } else {
      return null
    }
  }

  public async remove(key: string): Promise<void> {
    await Preferences.remove({key: key});
  }
}
