package com.gym.config;

import com.gym.entity.*;
import com.gym.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Set;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataSeeder implements CommandLineRunner {

    private final RoleRepository roleRepository;
    private final UserRepository userRepository;
    private final MemberRepository memberRepository;
    private final MembershipPlanRepository planRepository;
    private final SubscriptionRepository subscriptionRepository;
    private final PaymentRepository paymentRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public void run(String... args) {
        seedRoles();
        seedUsers();
        seedPlans();
        seedSampleMembers();
        log.info("✅ Data seeding complete.");
    }

    private void seedRoles() {
        for (Role.ERole r : Role.ERole.values()) {
            if (roleRepository.findByName(r).isEmpty()) {
                roleRepository.save(new Role(null, r));
            }
        }
    }

    private void seedUsers() {
        if (userRepository.existsByEmail("admin@gym.com")) return;

        Role adminRole = roleRepository.findByName(Role.ERole.ROLE_ADMIN).orElseThrow();
        Role trainerRole = roleRepository.findByName(Role.ERole.ROLE_TRAINER).orElseThrow();
        Role memberRole = roleRepository.findByName(Role.ERole.ROLE_MEMBER).orElseThrow();

        User admin = User.builder()
                .username("admin").email("admin@gym.com")
                .password(passwordEncoder.encode("Admin@123"))
                .firstName("Super").lastName("Admin").phone("9000000001")
                .roles(Set.of(adminRole)).enabled(true).build();
        userRepository.save(admin);

        User trainer = User.builder()
                .username("trainer1").email("trainer@gym.com")
                .password(passwordEncoder.encode("Trainer@123"))
                .firstName("John").lastName("Trainer").phone("9000000002")
                .roles(Set.of(trainerRole)).enabled(true).build();
        userRepository.save(trainer);

        User memberUser = User.builder()
                .username("member1").email("member@gym.com")
                .password(passwordEncoder.encode("Member@123"))
                .firstName("Jane").lastName("Doe").phone("9000000003")
                .roles(Set.of(memberRole)).enabled(true).build();
        userRepository.save(memberUser);
    }

    private void seedPlans() {
        if (planRepository.count() > 0) return;

        planRepository.save(MembershipPlan.builder()
                .name("Monthly Basic").planType(MembershipPlan.PlanType.MONTHLY)
                .durationMonths(1).price(new BigDecimal("999"))
                .description("Access to gym floor and basic equipment")
                .features("Gym Floor,Locker Room,Basic Equipment").active(true).build());

        planRepository.save(MembershipPlan.builder()
                .name("Quarterly Standard").planType(MembershipPlan.PlanType.QUARTERLY)
                .durationMonths(3).price(new BigDecimal("2499"))
                .description("Full access including group classes")
                .features("Gym Floor,Group Classes,Locker Room,Nutrition Guide").active(true).build());

        planRepository.save(MembershipPlan.builder()
                .name("Yearly Premium").planType(MembershipPlan.PlanType.YEARLY)
                .durationMonths(12).price(new BigDecimal("7999"))
                .description("All-inclusive premium membership")
                .features("Gym Floor,Group Classes,Personal Trainer,Sauna,Nutrition Guide,Guest Passes").active(true).build());
    }

    private void seedSampleMembers() {
        if (memberRepository.count() > 0) return;

        User memberUser = userRepository.findByEmail("member@gym.com").orElse(null);
        if (memberUser == null) return;

        Member member = Member.builder()
                .membershipId("GYM000001")
                .user(memberUser)
                .gender(Member.Gender.FEMALE)
                .bloodGroup("O+")
                .status(Member.MemberStatus.ACTIVE)
                .city("Mumbai").state("Maharashtra")
                .build();
        member = memberRepository.save(member);

        MembershipPlan plan = planRepository.findByActiveTrue().get(0);
        Subscription sub = Subscription.builder()
                .member(member).plan(plan)
                .startDate(LocalDate.now().minusDays(15))
                .endDate(LocalDate.now().plusDays(15))
                .amountPaid(plan.getPrice())
                .status(Subscription.SubscriptionStatus.ACTIVE).build();
        subscriptionRepository.save(sub);

        Payment payment = Payment.builder()
                .transactionId("TXN" + System.currentTimeMillis())
                .member(member).subscription(sub)
                .amount(plan.getPrice())
                .paymentMethod(Payment.PaymentMethod.CASH)
                .status(Payment.PaymentStatus.PAID)
                .description("Initial membership payment").build();
        paymentRepository.save(payment);
    }
}
