import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, ILike } from 'typeorm';
import { Produto } from '../entities/produto.entity';
import { CategoriaService } from '../../categoria/services/categoria.service';

@Injectable()
export class ProdutoService {
    constructor(
        @InjectRepository(Produto)
        private produtoRepository: Repository<Produto>,
        private categoriaService: CategoriaService,
    ) { }



    async findAll(): Promise<Produto[]> {
        return await this.produtoRepository.find({
            relations: { categoria: true }
        });
    }

    async findById(id: number): Promise<Produto> {
        const produto = await this.produtoRepository.findOne({
            where: { id },
            relations: { categoria: true }
        });

        if (!produto) {
            throw new NotFoundException('Produto não encontrado');
        }

        return produto;
    }

      async findByNome(nome: string): Promise<Produto[]> {
        return await this.produtoRepository.find({
            where: {
                nome: ILike(`%${nome}%`),
            },
            relations: { categoria: true }
        });
    }

    async create(produto: Produto): Promise<Produto> {
        await this.categoriaService.findByID(produto.categoria.id);

        return await this.produtoRepository.save(produto);
    }

    async update(produto: Produto): Promise<Produto> {
        await this.findById(produto.id);
        await this.categoriaService.findByID(produto.categoria.id);
        return await this.produtoRepository.save(produto);
    }
    
   
    async delete(id: number): Promise<void> {
        await this.findById(id);
        await this.produtoRepository.delete(id);
    }
}
