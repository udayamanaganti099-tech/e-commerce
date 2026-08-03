package com.E_commerce.project.Controller;

import com.E_commerce.project.DTO.ProductDTO;
import com.E_commerce.project.Entity.Product;
import com.E_commerce.project.Service.ProductService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/products")
public class ProductController {
    private final ProductService service;
    public ProductController(ProductService service){
        this.service=service;
    }
    @GetMapping
    public List<ProductDTO> getProducts(){
        return service.getProduct();
    }


    @PostMapping
    public ResponseEntity<ProductDTO> addProducts(@RequestBody ProductDTO product) {
        ProductDTO created = service.addProduct(product);
        return new ResponseEntity<>(created, HttpStatus.CREATED);

    }
    @PutMapping("/{id}")
    public ResponseEntity<String> updateProduct(@PathVariable Integer id,@RequestBody ProductDTO product){
        service.updateProduct(id,product);
        return  ResponseEntity.ok("updated successfully");
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteProduct(@PathVariable Integer id){
        service.deleteById(id);
        return ResponseEntity.ok("Deleted successfully");
    }
}
