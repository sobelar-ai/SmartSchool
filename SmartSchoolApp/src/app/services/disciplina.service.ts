import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from '../../environments/environment';
import { Disciplina } from '../models/disciplina';
import { PaginatedResult } from '../models/Pagination';

@Injectable({
  providedIn: 'root'
})
export class DisciplinaService {
  private http = inject(HttpClient);
  private get baseUrl(): string {
    return `${environment.mainUrl}${environment.apiVersion}/disciplina`;
  }

  getAll(
    page?: number,
    itemsPerPage?: number,
    nome?: string,
    ativo?: string
  ): Observable<PaginatedResult<Disciplina[]>> {
    const paginatedResult = new PaginatedResult<Disciplina[]>();
    let params = new HttpParams();

    if (page != null && itemsPerPage != null) {
      params = params.append('pageNumber', page.toString());
      params = params.append('pageSize', itemsPerPage.toString());
    }
    if (nome) {
      params = params.append('nome', nome);
    }
    if (ativo !== '' && ativo != null) {
      params = params.append('ativo', ativo);
    }

    return this.http.get<Disciplina[]>(this.baseUrl, { observe: 'response', params }).pipe(
      map(response => {
        paginatedResult.result = response.body || [];
        const paginationHeader = response.headers.get('Pagination');
        if (paginationHeader) {
          paginatedResult.pagination = JSON.parse(paginationHeader);
        }
        return paginatedResult;
      })
    );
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

  trocarEstado(id: number, ativo: boolean): Observable<any> {
    return this.http.patch(`${this.baseUrl}/${id}/trocarEstado`, { estado: ativo });
  }

  delete(id: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/${id}`);
  }
    matricularAluno(disciplinaId: number, alunoId: number): Observable<any> {
    return this.http.post(`${this.baseUrl}/${disciplinaId}/matricular/${alunoId}`, {});
  }

  desmatricularAluno(disciplinaId: number, alunoId: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/${disciplinaId}/desmatricular/${alunoId}`);
  }

}
