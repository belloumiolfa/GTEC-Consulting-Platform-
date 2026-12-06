import { SocialList } from '@/app/common/footer-item'
import { credits, currentYear } from '@/environments/environment'
import { Component } from '@angular/core'
import { RouterModule } from '@angular/router'

@Component({
  selector: 'app-footer3',
  standalone: true,
  imports: [RouterModule],
  templateUrl: './footer3.component.html',
  styles: ``,
})
export class Footer3Component {
  year = currentYear
  credits = credits
  socials = SocialList
}
