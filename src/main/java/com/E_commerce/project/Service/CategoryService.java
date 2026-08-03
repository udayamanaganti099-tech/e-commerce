package com.E_commerce.project.Service;

import com.E_commerce.project.Entity.Category;
import com.E_commerce.project.Entity.Product;
import com.E_commerce.project.Repository.CategoryRepo;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class CategoryService {
    private final CategoryRepo repo;
    public CategoryService(CategoryRepo repo){
        this.repo=repo;
    }

    public List<Category> getCategory() {
        return repo.findAll();
    }
    public void addCategory(Category category){
        repo.save(category);
    }


    public void updateCategory(Integer id,Category category) {
        Category existing=repo.findById(id).orElseThrow();
        existing.setName(category.getName());
        repo.save(existing);
    }

    public void DeleteCategory(Integer id) {
        repo.deleteById(id);
    }
                                 }
