import { environment } from '@/environments/environment'
import { HttpClient } from '@angular/common/http'
import { Injectable } from '@angular/core'
import {
  AboutStat,
  CourseStat,
  DashboardResponse,
  StudentCourseCount,
} from '../models/stratistic.model'
import { Observable } from 'rxjs'

@Injectable({
  providedIn: 'root',
})
export class StatisticServicecService {
  private baseUrl = environment.apiBaseUrl + '/dashboard'

  constructor(private http: HttpClient) {}

  getStatistic(): Observable<DashboardResponse> {
    return this.http.get<DashboardResponse>(this.baseUrl + '')
  }

  getCourseStatistic(): Observable<CourseStat> {
    return this.http.get<CourseStat>(this.baseUrl + '/course')
  }
  getRecrutmentStatistic(): Observable<AboutStat> {
    return this.http.get<AboutStat>(this.baseUrl + '/about')
  }
  getStudentStatistic(id: number | undefined): Observable<StudentCourseCount> {
    return this.http.get<StudentCourseCount>(this.baseUrl + '/student/' + id)
  }

  /* ** payment test ** */
  /*  stripePayment(payload: any) {
    return this.http.post<any>(
      `http://localhost:8081/api/payments/checkout`,
      payload
    )
  } */
}
