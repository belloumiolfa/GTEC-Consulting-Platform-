import { Component } from '@angular/core'

@Component({
  selector: 'about-client',
  standalone: true,
  imports: [],
  templateUrl: './client.component.html',
  styles: ``,
})
export class ClientComponent {
  clientList = [
    {
      image: 'assets/images/Technologies/Android.svg',
    },
    {
      image: 'assets/images/Technologies/Angular.svg',
    },
    {
      image: 'assets/images/Technologies/Google.svg',
    },
    {
      image: 'assets/images/Technologies/React.svg',
    },
    {
      image: 'assets/images/Technologies/Spring.svg',
    },
    {
      image: 'assets/images/Technologies/Python.svg',
    },
    {
      image: 'assets/images/Technologies/Java.svg',
    },

    {
      image: 'assets/images/Technologies/Microsoft.svg',
    },
    {
      image: 'assets/images/Technologies/JavaScript.svg',
    },
  ]
}
