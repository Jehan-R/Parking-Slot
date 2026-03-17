package com.parkease.service;

import com.parkease.model.Notification;
import com.parkease.model.User;
import com.parkease.repository.NotificationRepository;
import com.parkease.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;

    public void createNotification(User user, String title, String message, Notification.NotificationType type) {
        Notification notification = Notification.builder()
                .user(user)
                .title(title)
                .message(message)
                .type(type)
                .build();
        notificationRepository.save(notification);
    }
    
    public void createNotificationByEmail(String email, String title, String message, Notification.NotificationType type) {
        userRepository.findByEmail(email).ifPresent(user -> createNotification(user, title, message, type));
    }

    public List<Notification> getMyNotifications(String email) {
        User user = userRepository.findByEmail(email).orElseThrow();
        return notificationRepository.findTop10ByUserOrderByCreatedAtDesc(user);
    }

    public long getUnreadCount(String email) {
        User user = userRepository.findByEmail(email).orElseThrow();
        return notificationRepository.countByUserAndIsReadFalse(user);
    }

    public void markAsRead(Long id, String email) {
        User user = userRepository.findByEmail(email).orElseThrow();
        Notification notification = notificationRepository.findById(id).orElseThrow();
        
        if (notification.getUser().getId().equals(user.getId())) {
            notification.setIsRead(true);
            notificationRepository.save(notification);
        }
    }

    public void markAllRead(String email) {
        User user = userRepository.findByEmail(email).orElseThrow();
        List<Notification> notifications = notificationRepository.findByUserOrderByCreatedAtDesc(user);
        notifications.forEach(n -> {
            if (!n.getIsRead()) {
                n.setIsRead(true);
                notificationRepository.save(n);
            }
        });
    }
}
