
import { Component, OnInit } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { UserService } from '../../app/service/user.service';

@Component({
  selector: 'app-customer-profile',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './profile.html',
  styleUrl: './profile.css'
})
export class Profile implements OnInit {

  customerName = '';
  customerEmail = '';
  customerPhone = '';
  customerInitials = '';

  constructor(private userService: UserService) {}

  ngOnInit(): void {

    this.customerName = localStorage.getItem('userName') || 'Customer';
    this.customerEmail = localStorage.getItem('userEmail') || '';
    this.customerPhone = localStorage.getItem('userPhone') || '';

    this.customerInitials = this.getInitials(this.customerName);

    this.loadCustomerProfile();
  }

  loadCustomerProfile(): void {

    if (!this.customerEmail) {
      return;
    }

    this.userService.getUserProfile(this.customerEmail).subscribe({

      next: (response: any) => {

        this.customerName = response.name || this.customerName;
        this.customerEmail = response.email || this.customerEmail;
        this.customerPhone = response.phone || '';

        localStorage.setItem('userName', this.customerName);
        localStorage.setItem('userEmail', this.customerEmail);
        localStorage.setItem('userPhone', this.customerPhone);

        this.customerInitials = this.getInitials(this.customerName);
      },

      error: (error) => {
        console.error('Unable to load customer profile:', error);
      }

    });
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
