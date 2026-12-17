import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Aluno } from '../models/aluno';
import { environment } from '../../environments/environment'; // 👈 Importe o environment

@Injectable({
  providedIn: 'root'
})
export class AlunoService {
  private http = inject(HttpClient);
  private baseUrl = `${environment.mainUrl}v1/aluno`; // 👈 Usa a URL base do environment

  getAll(): Observable<Aluno[]> {
    return this.http.get<Aluno[]>(this.baseUrl);
  }

  getById(id: number): Observable<Aluno> {
    return this.http.get<Aluno>(`${this.baseUrl}/${id}`);
  }
  getByProfessorId(professorId: number): Observable<Aluno[]> {
    return this.http.get<Aluno[]>(`${this.baseUrl}/byprofessor/${professorId}`);
  }

  post(aluno: Aluno): Observable<Aluno> {
    return this.http.post<Aluno>(this.baseUrl, aluno);
  }

  put(aluno: Aluno): Observable<Aluno> {
    return this.http.put<Aluno>(`${this.baseUrl}/${aluno.id}`, aluno);
  }

  delete(id: number): Observable<string> {
    return this.http.delete(`${this.baseUrl}/${id}`, { responseType: 'text' });
  }
    trocarEstado(id: number, ativo: boolean): Observable<any> {
    return this.http.patch(`${this.baseUrl}/${id}/trocarEstado`, ativo);
  }

}
