import { environment } from '@/environments/environment'
import { HttpClient, HttpParams } from '@angular/common/http'
import { Injectable } from '@angular/core'
import { Observable } from 'rxjs'
import {
  GeneralSettings,
  SocialSettings,
  Success,
} from '../models/config.model'

@Injectable({
  providedIn: 'root',
})
export class SettingsServiceService {
  private baseUrl = environment.apiBaseUrl + '/settings'

  constructor(private http: HttpClient) {}

  /** ============================
   *  GET GENERAL SETTINGS
   *  GET /api/settings
   *  ============================ */
  getSettings(): Observable<Success<GeneralSettings>> {
    return this.http.get<Success<GeneralSettings>>(this.baseUrl + '/general')
  }

  /** ============================
   *  UPDATE GENERAL SETTINGS
   *  PUT /api/settings
   *  ============================ */
  updateSettings(
    settings: GeneralSettings
  ): Observable<Success<GeneralSettings>> {
    return this.http.put<Success<GeneralSettings>>(
      this.baseUrl + '/general',
      settings
    )
  }

  /** ============================
   *  RESET GENERAL SETTINGS
   *  PUT /api/settings/reset
   *  ============================ */
  resetSettings(): Observable<Success<GeneralSettings>> {
    return this.http.put<Success<GeneralSettings>>(
      `${this.baseUrl}/general/reset`,
      {}
    )
  }

  /** ============================
   *  GET SOCIAL SETTINGS
   *  GET /api/settings/social
   *  ============================ */
  getSocialSettings(): Observable<Success<SocialSettings>> {
    return this.http.get<Success<SocialSettings>>(`${this.baseUrl}/social`)
  }

  /** ============================
   *  UPDATE SOCIAL SETTINGS
   *  PUT /api/settings/social
   *  ============================ */
  updateSocialSettings(
    settings: SocialSettings
  ): Observable<Success<SocialSettings>> {
    return this.http.put<Success<SocialSettings>>(
      `${this.baseUrl}/social`,
      settings
    )
  }

  /** ============================
   *  RESET SOCIAL SETTINGS
   *  PUT /api/settings/social/reset
   *  ============================ */
  resetSocialSettings(): Observable<Success<SocialSettings>> {
    return this.http.put<Success<SocialSettings>>(
      `${this.baseUrl}/social/reset`,
      {}
    )
  }

  // =====================================
  //              IMAGES
  // =====================================

  /** ============================
   *  UPLOAD IMAGES
   *  POST /api/settings/images
   *  ============================ */
  uploadImages(files: FileList | File[]): Observable<Success<string[]>> {
    const formData = new FormData()

    Array.from(files).forEach((file) => {
      formData.append('files', file)
    })

    return this.http.post<Success<string[]>>(`${this.baseUrl}/images`, formData)
  }

  /** ============================
   *  GET IMAGES
   *  GET /api/settings/images
   *  ============================ */
  getImages(): Observable<Success<string[]>> {
    return this.http.get<Success<string[]>>(`${this.baseUrl}/images`)
  }

  /** ============================
   *  DELETE IMAGE
   *  DELETE /api/settings/images?url=
   *  ============================ */
  deleteImage(imageUrl: string): Observable<Success<string[]>> {
    const params = new HttpParams().set('url', imageUrl)

    return this.http.delete<Success<string[]>>(`${this.baseUrl}/images`, {
      params,
    })
  }
}
