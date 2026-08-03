package com.E_commerce.project.Repository;

import com.E_commerce.project.Entity.Order;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface OrderRepo extends JpaRepository<Order,Integer> {
    java.util.List<Order> findByUserId(Integer userId);
}
