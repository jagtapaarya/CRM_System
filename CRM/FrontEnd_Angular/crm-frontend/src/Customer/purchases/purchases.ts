
import { Component, OnInit } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-customer-purchases',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './purchases.html',
  styleUrl: './purchases.css'
})
export class Purchases implements OnInit {

  purchases: any[] = [];

  customerName = '';
  customerEmail = '';
  customerInitials = '';

  ngOnInit(): void {
    this.customerName = localStorage.getItem('userName') || 'Customer';
    this.customerEmail = localStorage.getItem('userEmail') || '';

    this.customerInitials = this.getInitials(this.customerName);
  }

  getInitials(name: string): string {
    if (!name || name === 'Customer') {
      return 'C';
    }

    return name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map(part => part.charAt(0).toUpperCase())
      .join('');
  }
}
