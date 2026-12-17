
import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-customer-dashboard',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './customer.html',
  styleUrl: './customer.css'
})
export class Customer {}
