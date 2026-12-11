
import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-welcome',
  standalone: true,
  imports: [],
  templateUrl: './welcome.html',
  styleUrl: './welcome.css'
})
export class Welcome {

  selectedRole = '';

  constructor(private router: Router) {}

  continue() {
    if (!this.selectedRole) {
      alert('Please select your role.');
      return;
    }

    this.router.navigate(['/access', this.selectedRole.toLowerCase()]);
  }
}
