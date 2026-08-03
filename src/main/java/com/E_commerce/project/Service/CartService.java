package com.E_commerce.project.Service;

import com.E_commerce.project.Entity.Cart;
import com.E_commerce.project.Entity.CartItems;
import com.E_commerce.project.Entity.Product;
import com.E_commerce.project.Entity.User;
import com.E_commerce.project.Repository.CartItemsRepo;
import com.E_commerce.project.Repository.CartRepo;
import com.E_commerce.project.Repository.ProductRepo;
import jakarta.transaction.Transactional;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@Transactional
public class CartService {

    private final ProductRepo productrepo;
    private final CartRepo cartrepo;
    private final CartItemsRepo itemsRepo;

    public CartService(ProductRepo productrepo, CartRepo cartrepo, CartItemsRepo itemsRepo) {
        this.productrepo = productrepo;
        this.cartrepo = cartrepo;
        this.itemsRepo = itemsRepo;
    }

    public Cart getOrCreateCartForUser(User user) {
        if (user.getCart() != null) {
            return user.getCart();
        }
        Cart cart = new Cart();
        cart.setUser(user);
        user.setCart(cart);
        return cartrepo.save(cart);
    }

    public void addCartItem(User user, Integer productId, int quantity) {
        Cart cart = getOrCreateCartForUser(user);
        Product product = productrepo.findById(productId).orElseThrow(() -> new RuntimeException("Product not found"));
        
        boolean found = false;
        for (CartItems item : cart.getItems()) {
            if (item.getProduct().getId().equals(product.getId())) {
                item.setQuantity(item.getQuantity() + quantity);
                found = true;
                break;
            }
        }
        if (!found) {
            CartItems newItem = new CartItems();
            newItem.setQuantity(quantity);
            newItem.setCart(cart);
            newItem.setProduct(product);
            cart.getItems().add(newItem);
        }
        cartrepo.save(cart);
    }

    public void deleteItem(User user, Integer productId) {
        Cart cart = getOrCreateCartForUser(user);
        cart.getItems().removeIf(item -> item.getProduct().getId().equals(productId));
        cartrepo.save(cart);
    }

    public void updateItem(User user, Integer productId, int qty) {
        Cart cart = getOrCreateCartForUser(user);
        for (CartItems item : cart.getItems()) {
            if (item.getProduct().getId().equals(productId)) {
                item.setQuantity(qty);
            }
        }
        cartrepo.save(cart);
    }

    public List<CartItems> getCartItemsForUser(User user) {
        Cart cart = getOrCreateCartForUser(user);
        return cart.getItems();
    }
}