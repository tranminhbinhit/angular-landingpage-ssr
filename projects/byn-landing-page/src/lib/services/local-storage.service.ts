import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

@Injectable({
  providedIn: 'root'
})
export class LocalStorageService {
  storage: Storage | any;

  constructor(@Inject(PLATFORM_ID) private platformId: Object) {
    if (isPlatformBrowser(this.platformId)) {
      this.storage = window.localStorage;
    }
  }

  set(key: string, value: any): void{
    if (!this.storage) return;
    if(typeof(value) == 'object' && value)
    {
      this.storage[key] = JSON.stringify(value);
    } else {
      this.storage[key] = value;
    }
  }

  get(key: string) : any {
    return this.storage ? this.storage[key] || false : false;
  }

  getObject(key: string) : any {
    return this.storage ? JSON.parse(this.storage[key] || '[]') : [];
  }

  getValue<T>(key: string): any{
    if (!this.storage) return [];
    const obj = JSON.parse(this.storage[key] || null);
    return <T>obj || [];
  }

  remove(key: string): any{
    if (this.storage) this.storage.removeItem(key);
  }

  clear(){
    if (this.storage) this.storage.clear();
  }
}
