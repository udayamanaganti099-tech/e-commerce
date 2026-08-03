package com.E_commerce.project.Service;

import com.E_commerce.project.DTO.ProductDTO;
import com.E_commerce.project.Entity.Product;
import com.E_commerce.project.Repository.ProductRepo;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class ProductService {
    private final ProductRepo repo;
    public ProductService(ProductRepo repo){
        this.repo=repo;
    }

    public List<ProductDTO> getProduct() {
        List<Product> products=repo.findAll();
        List<ProductDTO> productDTOS=new ArrayList<>();
        for(Product product:products){
            productDTOS.add(converttoDto(product));
        }
        return productDTOS;
    }

    public ProductDTO addProduct(ProductDTO product) {
        Product entity_product=convertToEntity(product);
        Product saved=repo.save(entity_product);
        return converttoDto(saved);

    }

    public ProductDTO updateProduct(Integer id, ProductDTO product) {
        Product existing=repo.findById(id).orElseThrow();
        existing.setName(product.getName());
        existing.setDescription(product.getDescription());
        existing.setQuantity(product.getQuantity());
        existing.setPrice(product.getPrice());
        existing.setPrice(product.getPrice());
        Product saved=repo.save(existing);
        return converttoDto(saved);
    }

    public void deleteById(Integer id) {
        repo.deleteById(id);
    }
    public ProductDTO converttoDto(Product product){
        ProductDTO dto=new ProductDTO();
        dto.setId(product.getId());
        dto.setName(product.getName());
        dto.setDescription(product.getDescription());
        dto.setPrice(product.getPrice());
        dto.setQuantity(product.getQuantity());
        dto.setCategory(product.getCategory());
        return dto;
    }
    public Product convertToEntity(ProductDTO dto){
        Product product=new Product();
        product.setId(dto.getId());
        product.setName(dto.getName());
        product.setDescription(dto.getDescription());
        product.setPrice(dto.getPrice());
        product.setQuantity(dto.getQuantity());
        return product;
    }

}
