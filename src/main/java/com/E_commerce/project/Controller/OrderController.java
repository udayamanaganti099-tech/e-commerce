package com.E_commerce.project.Controller;

import com.E_commerce.project.Entity.Order;
import com.E_commerce.project.Entity.User;
import com.E_commerce.project.Repository.UserRepo;
import com.E_commerce.project.Service.OrderService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/order")
public class OrderController {

    private final OrderService orderService;
    private final UserRepo userRepo;

    public OrderController(OrderService orderService, UserRepo userRepo) {
        this.orderService = orderService;
        this.userRepo = userRepo;
    }

    private User getAuthenticatedUser(Authentication authentication) {
        String username = authentication.getName();
        return userRepo.findByUsername(username).orElseThrow(() -> new RuntimeException("User not found"));
    }

    @PostMapping
    public ResponseEntity<?> placeOrder(Authentication authentication) {
        try {
            User user = getAuthenticatedUser(authentication);
            Order savedOrder = orderService.placeOrder(user);
            return new ResponseEntity<>(savedOrder, HttpStatus.CREATED);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping
    public List<Order> getOrders(Authentication authentication) {
        User user = getAuthenticatedUser(authentication);
        return orderService.getOrdersForUser(user);
    }
}
