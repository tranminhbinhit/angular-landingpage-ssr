/**
 * SAMPLE FILE: Violations Example
 * 
 * This file contains INTENTIONAL violations for testing the review system.
 * DO NOT use these patterns in real code!
 */

import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject } from 'rxjs';

// ❌ VIOLATION 1: Not standalone
@Component({
  selector: 'app-violations-example',  // ❌ VIOLATION 2: Should be 'byn-*' prefix
  templateUrl: './violations-example.component.html',
  standalone: false,  // ❌ Should be true
  // ❌ VIOLATION 3: Missing OnPush
})
export class ViolationsExampleComponent implements OnInit {
  
  // ❌ VIOLATION 4: Using @Input decorator
  @Input() userId!: number;
  
  // ❌ VIOLATION 5: Using @Output decorator
  @Output() userChanged = new EventEmitter<number>();
  
  // ❌ VIOLATION 6: BehaviorSubject in component
  private counter = new BehaviorSubject<number>(0);
  
  // ❌ VIOLATION 7: Constructor injection
  constructor(
    private http: HttpClient,  // ❌ VIOLATION 8: HttpClient in component
    private anotherService: any  // ❌ VIOLATION 9: any type
  ) {}
  
  ngOnInit() {
    // ❌ VIOLATION 10: Subscribe without cleanup
    this.http.get('/api/users').subscribe(data => {
      console.log(data);
    });
    
    // ❌ VIOLATION 11: Direct window usage (SSR unsafe)
    const width = window.innerWidth;
    
    // ❌ VIOLATION 12: localStorage without platform check
    localStorage.setItem('key', 'value');
  }
  
  // ❌ VIOLATION 13: Function with any parameter
  processData(data: any) {
    return data.value;
  }
}

// ❌ VIOLATION 14: Interface without I prefix
interface User {
  id: number;
  name: string;
}
