import { environment } from '@/environments/environment'
import { HttpClient } from '@angular/common/http'
import { Injectable } from '@angular/core'
import { Observable } from 'rxjs'

@Injectable({
  providedIn: 'root',
})
export class PaymentServiceService {
  private baseUrl = environment.apiBaseUrl + '/payments'

  constructor(private http: HttpClient) {}

  /* ** payment test ** */
  stripePayment(payload: any) {
    return this.http.post<any>(`${this.baseUrl}/checkout`, payload)
  }
  getStudentPaymentList(studentId?: number): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/list/${studentId}`)
  }
  getPaymentList(): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/list`)
  }
}
