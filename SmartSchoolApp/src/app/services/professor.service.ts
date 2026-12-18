import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { Professor } from '../models/professor';
import { PaginatedResult } from '../models/Pagination';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ProfessorService {
  private http = inject(HttpClient);
  private baseUrl = `${environment.mainUrl}${environment.apiVersion}/professor`;

  getAll(
    page?: number,
    itemsPerPage?: number,
    nome?: string,
    ativo?: string
  ): Observable<PaginatedResult<Professor[]>> {
    const paginatedResult: PaginatedResult<Professor[]> = new PaginatedResult<Professor[]>();
    let params = new HttpParams();

    if (page != null && itemsPerPage != null) {
      params = params.append('pageNumber', page.toString());
      params = params.append('pageSize', itemsPerPage.toString());
    }

    if (nome && nome.trim() !== '') {
      params = params.append('nome', nome.trim());
    }

    if (ativo && ativo !== '') {
      params = params.append('ativo', ativo);
    }

    return this.http.get<Professor[]>(this.baseUrl, { observe: 'response', params }).pipe(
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
