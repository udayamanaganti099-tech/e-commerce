package com.E_commerce.project.Repository;

import com.E_commerce.project.Entity.Cart;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CartRepo extends JpaRepository<Cart,Integer> {

}
