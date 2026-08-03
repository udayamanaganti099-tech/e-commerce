package com.E_commerce.project.Controller;

import com.E_commerce.project.Entity.Category;
import com.E_commerce.project.Service.CategoryService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/category")
public class CategoryController {
    private final CategoryService service;
    public CategoryController(CategoryService service){
        this.service=service;
    }
    @GetMapping
    public List<Category> getCategory(){
        return service.getCategory();
    }
    @PostMapping
    public String addCategory(@RequestBody Category category){
        service.addCategory(category);
        return "Added successfully";
    }
    @PutMapping("/{id}")
    public String updateCategory(@PathVariable Integer id,@RequestBody Category category){
        service.updateCategory(id,category);
        return "Updated successfully";
    }
    @DeleteMapping("/{id}")
    public String DeleteCategory(@PathVariable Integer id){
        service.DeleteCategory(id);
        return "Deleted successfully";
    }
}
