package com.stockapp.stockapp.service;

import java.security.SecureRandom;
import java.util.List;
import java.util.Map;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.stockapp.stockapp.entity.AuditLog;
import com.stockapp.stockapp.entity.User;
import com.stockapp.stockapp.repository.AuditLogRepository;
import com.stockapp.stockapp.repository.IncomingShipmentRepository;
import com.stockapp.stockapp.repository.OtpRepository;
import com.stockapp.stockapp.repository.PurchaseOrderRepository;
import com.stockapp.stockapp.repository.SalesOrderRepository;
import com.stockapp.stockapp.repository.UserRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
@RequiredArgsConstructor
public class AdminService {

	private final UserRepository userRepository;
    private final OtpRepository      otpRepository;
    private final SalesOrderRepository       salesOrderRepository;       // ← ADD
    private final PurchaseOrderRepository    purchaseOrderRepository;    // ← ADD
    private final IncomingShipmentRepository incomingShipmentRepository; 
	private final AuditLogRepository auditLogRepository;
	private final EmailService emailService;
	private final PasswordEncoder passwordEncoder;

	private static final SecureRandom RANDOM = new SecureRandom();
	private static final String CHARS = "ABCDEFGHJKMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789";

	@Transactional
	public Map<String, Object> createUser(String email, String username,
	                                       Map<String, Boolean> restrictions,
	                                       Object userModulesInput,
	                                       Long adminId) {
	    if (userRepository.existsByEmail(email))
	        throw new IllegalArgumentException("Email already exists.");

	    Map<String, Boolean> perms = restrictions != null ? restrictions
	            : Map.of("view_stock",true,"add_stock",false,
	                      "edit_stock",false,"delete_stock",false);

	    // ── Parse modules — can be String or List<String> ─────────────────
	    String modulesStr = "PURCHASE_SALES"; // default
	    if (userModulesInput instanceof String s && !s.isBlank()) {
	        modulesStr = s;
	    } else if (userModulesInput instanceof java.util.List<?> list) {
	        modulesStr = list.stream()
	                .map(Object::toString)
	                .collect(java.util.stream.Collectors.joining(","));
	    }

	    String tempPwd = generatePassword(10);
	    User user = User.builder()
	            .email(email)
	            .username(username)
	            .passwordHash(passwordEncoder.encode(tempPwd))
	            .role(User.Role.USER)
	            .userModules(modulesStr)
	            .registered(false)
	            .restrictions(perms)
	            .createdBy(adminId)
	            .build();

	    user = userRepository.save(user);
	    emailService.sendCredentials(email,
	            username != null ? username : email, tempPwd);

	    audit(adminId, email, "CREATE_USER", "users",
	          user.getId(), "Created: " + email + " modules: " + modulesStr);

	    log.info("Temp password for {}: {}", email, tempPwd);

	    return Map.of(
	        "id",           user.getId(),
	        "email",        user.getEmail(),
	        "userModules",  modulesStr,
	        "message",      "User created successfully.",
	        "dev_password", tempPwd
	    );
	}

	public List<User> listUsers() {
		return userRepository.findAll();
	}

	@Transactional
	public void updateRestrictions(Long userId, Map<String, Boolean> restrictions, Long adminId) {
		User user = userRepository.findById(userId).orElseThrow(() -> new RuntimeException("User not found."));
		if (user.getRole() == User.Role.ADMIN)
			throw new IllegalArgumentException("Cannot modify admin permissions.");
		user.setRestrictions(restrictions);
		userRepository.save(user);
		audit(adminId, null, "UPDATE_RESTRICTIONS", "users", userId, restrictions.toString());
	}

	@Transactional
	public void deleteUser(Long userId, Long adminId) {
	    User user = userRepository.findById(userId)
	            .orElseThrow(() -> new RuntimeException("User not found."));

	    if (user.getRole() == User.Role.ADMIN)
	        throw new IllegalArgumentException("Cannot delete admin account.");

	    // Step 1 — Delete OTPs
	    otpRepository.deleteAllByEmail(user.getEmail());

	    // Step 2 — Nullify sales_orders created_by
	    salesOrderRepository.findAll().forEach(order -> {
	        if (order.getCreatedBy() != null
	                && order.getCreatedBy().getId().equals(userId)) {
	            order.setCreatedBy(null);
	            salesOrderRepository.save(order);
	        }
	    });

	    // Step 3 — Nullify purchase_orders created_by
	    purchaseOrderRepository.findAll().forEach(order -> {
	        if (order.getCreatedBy() != null
	                && order.getCreatedBy().getId().equals(userId)) {
	            order.setCreatedBy(null);
	            purchaseOrderRepository.save(order);
	        }
	    });

	    // Step 4 — Nullify incoming_shipments received_by
	    incomingShipmentRepository.findAll().forEach(shipment -> {
	        if (shipment.getReceivedBy() != null
	                && shipment.getReceivedBy().getId().equals(userId)) {
	            shipment.setReceivedBy(null);
	            incomingShipmentRepository.save(shipment);
	        }
	    });

	    // Step 5 — Now safely delete user
	    userRepository.delete(user);

	    audit(adminId, user.getEmail(), "DELETE_USER", "users",
	          userId, "Deleted: " + user.getEmail());
	}

	public List<AuditLog> getAuditLog() {
		return auditLogRepository.findAllByOrderByCreatedAtDesc(org.springframework.data.domain.PageRequest.of(0, 100))
				.getContent();
	}

	private void audit(Long userId, String email, String action, String entity, Long entityId, String details) {
		auditLogRepository.save(AuditLog.builder().userId(userId).userEmail(email).action(action).entity(entity)
				.entityId(entityId).details(details).build());
	}

	private String generatePassword(int length) {
		StringBuilder sb = new StringBuilder(length);
		for (int i = 0; i < length; i++)
			sb.append(CHARS.charAt(RANDOM.nextInt(CHARS.length())));
		return sb.toString();
	}
	
	@Transactional
	public Map<String, Object> updateUser(Long userId,
	                                       Map<String, Object> updates,
	                                       Long adminId) {
	    User user = userRepository.findById(userId)
	            .orElseThrow(() -> new RuntimeException("User not found."));

	    if (user.getRole() == User.Role.ADMIN)
	        throw new IllegalArgumentException("Cannot modify admin account.");

	    // Update modules if provided
	    if (updates.containsKey("userModules")) {
	        Object modulesInput = updates.get("userModules");
	        String modulesStr;
	        if (modulesInput instanceof java.util.List<?> list) {
	            modulesStr = list.stream()
	                    .map(Object::toString)
	                    .collect(java.util.stream.Collectors.joining(","));
	        } else {
	            modulesStr = modulesInput.toString();
	        }
	        user.setUserModules(modulesStr);
	    }

	    // Update username if provided
	    if (updates.containsKey("username")) {
	        String newUsername = (String) updates.get("username");
	        if (newUsername != null && !newUsername.equals(user.getUsername())
	                && userRepository.existsByUsername(newUsername))
	            throw new IllegalArgumentException("Username already taken.");
	        user.setUsername(newUsername);
	    }

	    userRepository.save(user);
	    audit(adminId, user.getEmail(), "UPDATE_USER", "users",
	          userId, "Updated modules to: " + user.getUserModules());

	    return Map.of(
	        "id",          user.getId(),
	        "email",       user.getEmail(),
	        "userModules", user.getUserModules(),
	        "message",     "User updated successfully."
	    );
	}
}