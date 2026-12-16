import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Professor } from '../models/professor';
import { environment } from '../../environments/environment'; // 👈 Importe o environment

@Injectable({
  providedIn: 'root'
})
export class ProfessorService {
  private http = inject(HttpClient);
  private baseUrl = `${environment.mainUrl}v1/professor`; // 👈 Usa a URL base do environment

  getAll(): Observable<Professor[]> {
    return this.http.get<Professor[]>(this.baseUrl);
  }

  getById(id: number): Observable<Professor> {
    return this.http.get<Professor>(`${this.baseUrl}/${id}`);
  }
    getByAlunoId(alunoId: number): Observable<Professor[]> {
    return this.http.get<Professor[]>(`${this.baseUrl}/byaluno/${alunoId}`);
  }


  post(professor: Professor): Observable<Professor> {
    return this.http.post<Professor>(this.baseUrl, professor);
  }

  put(professor: Professor): Observable<Professor> {
    return this.http.put<Professor>(`${this.baseUrl}/${professor.id}`, professor);
  }

  delete(id: number): Observable<string> {
    return this.http.delete(`${this.baseUrl}/${id}`, { responseType: 'text' });
  }
}
