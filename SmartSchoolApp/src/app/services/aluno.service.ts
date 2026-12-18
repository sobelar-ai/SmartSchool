import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { Aluno } from '../models/aluno';
import { PaginatedResult } from '../models/Pagination';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AlunoService {
  private http = inject(HttpClient);
  private baseUrl = `${environment.mainUrl}${environment.apiVersion}/aluno`;

  getAll(
    page?: number,
    itemsPerPage?: number,
    nome?: string,
    matricula?: number | null,
    ativo?: string
  ): Observable<PaginatedResult<Aluno[]>> {
    const paginatedResult: PaginatedResult<Aluno[]> = new PaginatedResult<Aluno[]>();
    let params = new HttpParams();

    if (page != null && itemsPerPage != null) {
      params = params.append('pageNumber', page.toString());
      params = params.append('pageSize', itemsPerPage.toString());
    }

    if (nome && nome.trim() !== '') {
      params = params.append('nome', nome.trim());
    }

    if (matricula != null && matricula > 0) {
      params = params.append('matricula', matricula.toString());
    }

    if (ativo && ativo !== '') {
      params = params.append('ativo', ativo);
    }

    return this.http.get<Aluno[]>(this.baseUrl, { observe: 'response', params }).pipe(
      map(response => {
        paginatedResult.result = response.body || [];
        const paginationHeader = response.headers.get('Pagination');
        if (paginationHeader != null) {
          paginatedResult.pagination = JSON.parse(paginationHeader);
        }
        return paginatedResult;
      })
    );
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

  getByDisciplinaId(disciplinaId: number): Observable<Aluno[]> {
    return this.http.get<Aluno[]>(`${this.baseUrl}/ByDisciplina/${disciplinaId}`);
  }
}
