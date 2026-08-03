package com.E_commerce.project;

import com.E_commerce.project.Entity.Cart;
import com.E_commerce.project.Entity.Category;
import com.E_commerce.project.Entity.Product;
import com.E_commerce.project.Entity.User;
import com.E_commerce.project.Repository.CartItemsRepo;
import com.E_commerce.project.Repository.CartRepo;
import com.E_commerce.project.Repository.CategoryRepo;
import com.E_commerce.project.Repository.OrderItemsRepo;
import com.E_commerce.project.Repository.OrderRepo;
import com.E_commerce.project.Repository.ProductRepo;
import com.E_commerce.project.Repository.UserRepo;
import jakarta.transaction.Transactional;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class DataLoader implements CommandLineRunner {

    private final CategoryRepo categoryRepo;
    private final ProductRepo productRepo;
    private final CartRepo cartRepo;
    private final CartItemsRepo cartItemsRepo;
    private final OrderItemsRepo orderItemsRepo;
    private final OrderRepo orderRepo;
    private final UserRepo userRepo;
    private final PasswordEncoder passwordEncoder;

    public DataLoader(CategoryRepo categoryRepo, ProductRepo productRepo, CartRepo cartRepo,
                      CartItemsRepo cartItemsRepo, OrderItemsRepo orderItemsRepo, OrderRepo orderRepo,
                      UserRepo userRepo, PasswordEncoder passwordEncoder) {
        this.categoryRepo = categoryRepo;
        this.productRepo = productRepo;
        this.cartRepo = cartRepo;
        this.cartItemsRepo = cartItemsRepo;
        this.orderItemsRepo = orderItemsRepo;
        this.orderRepo = orderRepo;
        this.userRepo = userRepo;
        this.passwordEncoder = passwordEncoder;
    }

    private Product makeProduct(String name, String description, double price, int qty, Category category) {
        Product p = new Product();
        p.setName(name);
        p.setDescription(description);
        p.setPrice(price);
        p.setQuantity(qty);
        p.setCategory(category);
        return p;
    }

    @Override
    @Transactional
    public void run(String... args) throws Exception {

        // Seed default users only once
        if (userRepo.count() == 0) {
            User user1 = new User("user1", "user1@example.com", passwordEncoder.encode("password123"), "ROLE_USER");
            Cart cart1 = new Cart();
            cart1.setUser(user1);
            user1.setCart(cart1);
            userRepo.save(user1);

            User admin = new User("admin", "admin@example.com", passwordEncoder.encode("admin123"), "ROLE_ADMIN");
            Cart cart2 = new Cart();
            cart2.setUser(admin);
            admin.setCart(cart2);
            userRepo.save(admin);

            System.out.println("Default users created: user1 / password123, admin / admin123");
        }

        // Always refresh products & categories on startup.
        // Must delete in FK dependency order to avoid constraint violations:
        //  order_items → cart_items → orders → products → categories
        orderItemsRepo.deleteAll();  // references product + order
        cartItemsRepo.deleteAll();   // references product + cart
        orderRepo.deleteAll();       // references user
        productRepo.deleteAll();     // references category
        categoryRepo.deleteAll();

        // ── Categories ──────────────────────────────────────────────────────────
        Category electronics = new Category();
        electronics.setName("Electronics");
        electronics.setDescription("Latest gadgets, smartphones, laptops and audio equipment");

        Category fashion = new Category();
        fashion.setName("Fashion");
        fashion.setDescription("Premium clothing, footwear and accessories for every style");

        Category home = new Category();
        home.setName("Home & Living");
        home.setDescription("Furniture, decor and essentials to elevate your living space");

        Category sports = new Category();
        sports.setName("Sports & Fitness");
        sports.setDescription("Equipment and gear for an active and healthy lifestyle");

        categoryRepo.saveAll(List.of(electronics, fashion, home, sports));

        // ── Electronics ─────────────────────────────────────────────────────────
        List<Product> products = List.of(
            makeProduct(
                "Apple iPhone 15 Pro",
                "6.1\" Super Retina XDR display, A17 Pro chip, 48MP camera system, titanium design with Action Button.",
                1199.99, 35, electronics
            ),
            makeProduct(
                "Samsung Galaxy S24 Ultra",
                "6.8\" Dynamic AMOLED 2X, 200MP camera, built-in S Pen, Snapdragon 8 Gen 3 chipset.",
                1099.99, 28, electronics
            ),
            makeProduct(
                "Sony WH-1000XM5 Headphones",
                "Industry-leading noise cancellation, 30-hour battery life, crystal-clear hands-free calling.",
                349.99, 60, electronics
            ),
            makeProduct(
                "Apple MacBook Air M3",
                "13.6\" Liquid Retina display, Apple M3 chip, 18-hour battery, thin & light fanless design.",
                1299.99, 20, electronics
            ),
            makeProduct(
                "iPad Pro 12.9\" M4",
                "Ultra-thin OLED display, M4 chip, Apple Pencil Pro compatible, perfect for creatives.",
                1099.99, 25, electronics
            ),
            makeProduct(
                "DJI Mini 4 Pro Drone",
                "4K/60fps HDR video, tri-directional obstacle sensing, 34-minute flight time, foldable design.",
                759.99, 15, electronics
            ),

            // ── Fashion ─────────────────────────────────────────────────────────
            makeProduct(
                "Nike Air Max 270",
                "Max Air cushioning, engineered mesh upper for breathability, lifestyle sneaker with bold silhouette.",
                149.99, 80, fashion
            ),
            makeProduct(
                "Levi's 501 Original Jeans",
                "The original straight-fit jean since 1873. Made with 100% cotton denim, button fly, classic 5-pocket styling.",
                59.99, 120, fashion
            ),
            makeProduct(
                "Ray-Ban Aviator Sunglasses",
                "Classic gold metal frame, green G-15 lenses with 100% UV protection. Timeless iconic style.",
                174.99, 55, fashion
            ),
            makeProduct(
                "The North Face Puffer Jacket",
                "700-fill goose down insulation, water-resistant shell, packable design. Stay warm in any weather.",
                229.99, 40, fashion
            ),
            makeProduct(
                "Fossil Gen 6 Smart Watch",
                "1.28\" AMOLED display, Wear OS, heart rate & SpO2 sensor, 3-day battery, classic leather strap.",
                249.99, 35, fashion
            ),

            // ── Home & Living ────────────────────────────────────────────────────
            makeProduct(
                "Dyson V15 Detect Vacuum",
                "Laser dust detection, 60-minute runtime, HEPA filtration, LCD screen showing real-time particle counts.",
                699.99, 18, home
            ),
            makeProduct(
                "Philips Hue Starter Kit",
                "4x smart white & colour ambiance bulbs + Bridge. 16 million colours, voice & app controlled.",
                199.99, 45, home
            ),
            makeProduct(
                "Instant Pot Duo 7-in-1",
                "Pressure cooker, slow cooker, rice cooker, steamer, sauté, yogurt maker & warmer. 6-quart capacity.",
                89.99, 70, home
            ),
            makeProduct(
                "Nespresso Vertuo Next Coffee Machine",
                "Centrifusion technology, five cup sizes, 30-second heat-up, compatible with 30+ coffee blends.",
                179.99, 30, home
            ),

            // ── Sports & Fitness ─────────────────────────────────────────────────
            makeProduct(
                "Garmin Forerunner 265",
                "AMOLED display, GPS running watch, VO2 max, training readiness, 13-day battery life.",
                449.99, 25, sports
            ),
            makeProduct(
                "Bowflex SelectTech 552 Dumbbells",
                "Adjusts from 5 to 52.5 lbs in 2.5 lb increments. Replaces 15 sets of weights. Compact storage.",
                399.99, 12, sports
            ),
            makeProduct(
                "Yoga Mat Premium 6mm",
                "Non-slip natural rubber base, alignment lines, moisture-wicking microfiber top, includes carry strap.",
                49.99, 100, sports
            ),
            makeProduct(
                "Whey Protein Gold Standard 5lb",
                "24g protein per serving, 5.5g BCAAs, gluten-free, available in double rich chocolate flavour.",
                69.99, 85, sports
            )
        );

        productRepo.saveAll(products);

        System.out.println("✅ Product catalogue refreshed: " + products.size() + " products across 4 categories.");
    }
}
