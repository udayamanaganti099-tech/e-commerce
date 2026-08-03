package com.E_commerce.project.Controller;

import com.E_commerce.project.DTO.CartDTO;
import com.E_commerce.project.Entity.CartItems;
import com.E_commerce.project.Entity.User;
import com.E_commerce.project.Repository.UserRepo;
import com.E_commerce.project.Service.CartService;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/cart")
public class CartController {

    private final CartService service;
    private final UserRepo userRepo;

    public CartController(CartService service, UserRepo userRepo) {
        this.service = service;
        this.userRepo = userRepo;
    }

    private User getAuthenticatedUser(Authentication authentication) {
        String username = authentication.getName();
        return userRepo.findByUsername(username).orElseThrow(() -> new RuntimeException("User not found"));
    }

    @GetMapping
    public List<CartItems> getCartItems(Authentication authentication) {
        User user = getAuthenticatedUser(authentication);
        return service.getCartItemsForUser(user);
    }

    @PostMapping
    public String addCartItem(@RequestBody CartDTO cartDTO, Authentication authentication) {
        User user = getAuthenticatedUser(authentication);
        service.addCartItem(user, cartDTO.getProductId(), cartDTO.getQuantity());
        return "Item added successfully";
    }

    @PutMapping
    public String updateItem(@RequestBody CartDTO cartDTO, Authentication authentication) {
        User user = getAuthenticatedUser(authentication);
        service.updateItem(user, cartDTO.getProductId(), cartDTO.getQuantity());
        return "Updated successfully";
    }

    @DeleteMapping
    public String deleteItem(@RequestBody CartDTO cartDTO, Authentication authentication) {
        User user = getAuthenticatedUser(authentication);
        service.deleteItem(user, cartDTO.getProductId());
        return "Deleted successfully";
    }
}
