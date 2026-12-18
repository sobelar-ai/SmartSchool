import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Curso } from '../models/curso';

@Injectable({
  providedIn: 'root'
})
export class CursoService {
  private http = inject(HttpClient);

  private get baseUrl(): string {
    return `${environment.mainUrl}${environment.apiVersion}/curso`;
  }

  getAll(): Observable<Curso[]> {
    return this.http.get<Curso[]>(this.baseUrl);
  }
}
