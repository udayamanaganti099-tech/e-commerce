package com.E_commerce.project.Repository;

import com.E_commerce.project.Entity.Cart;
import com.E_commerce.project.Entity.CartItems;
import org.springframework.data.jpa.repository.JpaRepository;

import java.lang.ScopedValue;

public interface CartItemsRepo extends JpaRepository<CartItems,Integer> {

}
