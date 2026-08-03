package com.E_commerce.project.Service;

import com.E_commerce.project.Entity.*;
import com.E_commerce.project.Repository.CartRepo;
import com.E_commerce.project.Repository.OrderRepo;
import jakarta.transaction.Transactional;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class OrderService {

    private final CartRepo cartRepo;
    private final OrderRepo orderRepo;
    private final CartService cartService;

    public OrderService(CartRepo cartRepo, OrderRepo orderRepo, CartService cartService) {
        this.cartRepo = cartRepo;
        this.orderRepo = orderRepo;
        this.cartService = cartService;
    }

    public Order placeOrder(User user) {
        Cart cart = cartService.getOrCreateCartForUser(user);
        if (cart.getItems().isEmpty()) {
            throw new RuntimeException("Cannot place order with an empty cart");
        }

        Order order = new Order();
        order.setUser(user);
        List<OrderItems> orderItems = new ArrayList<>();
        double totalAmount = 0;

        for (CartItems cartItem : cart.getItems()) {
            OrderItems item = new OrderItems();
            item.setProduct(cartItem.getProduct());
            item.setQuantity(cartItem.getQuantity());
            item.setPrice(cartItem.getProduct().getPrice());
            item.setOrder(order);
            orderItems.add(item);
            totalAmount += item.getPrice() * item.getQuantity();
        }

        order.setOrderItems(orderItems);
        order.setTotalAmount(totalAmount);

        Order savedOrder = orderRepo.save(order);

        // Clear cart
        cart.getItems().clear();
        cartRepo.save(cart);

        return savedOrder;
    }

    @Transactional
    public List<Order> getOrdersForUser(User user) {
        return orderRepo.findByUserId(user.getId());
    }

    public List<Order> getAllOrders() {
        return orderRepo.findAll();
    }
}
