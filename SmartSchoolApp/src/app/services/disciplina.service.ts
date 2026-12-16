import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Disciplina } from '../models/disciplina';
import { environment } from '../../environments/environment';



@Injectable({
  providedIn: 'root'
})
export class DisciplinaService {
  private http = inject(HttpClient);
  private baseUrl = `${environment.mainUrl}v1/disciplina`;

  getAll(): Observable<Disciplina[]> {
    return this.http.get<Disciplina[]>(this.baseUrl);
  }

  getById(id: number): Observable<Disciplina> {
    return this.http.get<Disciplina>(`${this.baseUrl}/${id}`);
  }

  post(disciplina: Disciplina): Observable<Disciplina> {
    return this.http.post<Disciplina>(this.baseUrl, disciplina);
  }

  put(disciplina: Disciplina): Observable<Disciplina> {
    return this.http.put<Disciplina>(`${this.baseUrl}/${disciplina.id}`, disciplina);
  }

  delete(id: number): Observable<string> {
    return this.http.delete(`${this.baseUrl}/${id}`, { responseType: 'text' });
  }
}
