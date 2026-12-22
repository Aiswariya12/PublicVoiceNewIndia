package com.newindia.config;

import com.newindia.community.CommunityGroup;
import com.newindia.community.CommunityGroupRepository;
import com.newindia.community.CommunityProject;
import com.newindia.community.CommunityRepository;
import com.newindia.department.Department;
import com.newindia.department.DepartmentRepository;
import com.newindia.issue.*;
import com.newindia.location.Location;
import com.newindia.location.LocationAlias;
import com.newindia.location.LocationAliasRepository;
import com.newindia.location.LocationRepository;
import com.newindia.user.Role;
import com.newindia.user.User;
import com.newindia.user.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.time.Year;
import java.util.*;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final DepartmentRepository departmentRepository;
    private final LocationRepository locationRepository;
    private final LocationAliasRepository aliasRepository;
    private final CommunityGroupRepository groupRepository;
    private final CommunityRepository projectRepository;
    private final IssueRepository issueRepository;
    private final IssueTimelineRepository timelineRepository;
    private final IssueCommentRepository commentRepository;
    private final PasswordEncoder passwordEncoder;
    private final JdbcTemplate jdbcTemplate;

    @Value("${app.seed.enabled:true}")
    private boolean seedEnabled;

    @Override
    public void run(String... args) {
        // Ensure PostgreSQL enum check constraints accept newly added enum values (ddl-auto=update does not alter existing CHECK constraints)
        syncEnumCheckConstraints();

        if (!seedEnabled) {
            log.info("Demo data seeding disabled (app.seed.enabled=false).");
            return;
        }
        log.info("Checking PublicVoice NewIndia seed data...");

        // 1. Seed Users (all 5 roles, password = "password123")
        User citizen = ensureUser("citizen@newindia.gov.in", "Aarav Sharma", Role.CITIZEN);
        User officer = ensureUser("officer.pwd@newindia.gov.in", "Rajesh Verma (PWD)", Role.OFFICER);
        User verifier = ensureUser("verifier.zone1@newindia.gov.in", "Kavita Singh", Role.VERIFIER);
        User communityUser = ensureUser("community@newindia.gov.in", "Green Odisha Volunteers", Role.COMMUNITY);
        ensureUser("admin@newindia.gov.in", "Administrator", Role.ADMIN);

        // 2. Seed Departments
        Department pwd = ensureDept("PWD", "Public Works Department", "Roads, bridges, footpaths & resurfacing", "Er. Sunil Mohanty", "pwd@newindia.gov.in", "1800-11-2021", 72);
        Department water = ensureDept("WATER", "Water Supply & Jal Board", "Drinking water pipelines, tanks & quality", "Smt. Meera Nair", "water@newindia.gov.in", "1800-11-2022", 48);
        Department san = ensureDept("SAN", "Municipal Sanitation Board", "Garbage collection, waste segregation & sweeping", "Sri Ramesh Das", "sanitation@newindia.gov.in", "1800-11-2023", 24);
        Department elec = ensureDept("ELEC", "Electricity & Street Lighting", "LED streetlights, poles & night safety", "Er. Vivek Kulkarni", "lighting@newindia.gov.in", "1800-11-2024", 48);
        Department drain = ensureDept("DRAIN", "Stormwater & Drainage Dept", "Culverts, sewer lines & monsoon waterlogging", "Er. Anita Rao", "drainage@newindia.gov.in", "1800-11-2025", 48);
        Department edu = ensureDept("EDU", "School Infrastructure Dept", "Government school buildings, roofs & sanitation", "Dr. Prakash Jena", "schools@newindia.gov.in", "1800-11-2026", 36);
        Department gen = ensureDept("GEN", "General Municipal Works", "Parks, encroachments & civic amenities", "Sri Manoj Tiwari", "civic@newindia.gov.in", "1800-11-2027", 96);

        // 3. Seed LGD Canonical Locations + Spelling Aliases
        Location brahmapur = ensureLocation("Brahmapur", "Ganjam", "Odisha", "Brahmapur Sadar", "CITY", "760001", "LGD-21-388-01", 19.3150, 84.7941, "Brahmapur Municipal Corporation", "2022–2027", true, List.of("Berhampur", "BAM", "Silk City", "Berhampur Odisha"));
        Location bhubaneswar = ensureLocation("Bhubaneswar", "Khordha", "Odisha", "Bhubaneswar", "CITY", "751001", "LGD-21-386-01", 20.2961, 85.8245, "Bhubaneswar Municipal Corporation", "2022–2027", true, List.of("BBSR", "Temple City"));
        Location cuttack = ensureLocation("Cuttack", "Cuttack", "Odisha", "Cuttack Sadar", "CITY", "753001", "LGD-21-381-01", 20.4625, 85.8830, "Cuttack Municipal Corporation", "2022–2027", true, List.of("CTC", "Silver City"));
        Location delhi = ensureLocation("Connaught Place", "New Delhi", "Delhi", "Chanakya Puri", "WARD", "110001", "LGD-07-077-01", 28.6315, 77.2167, "NDMC Council", "2022–2027", true, List.of("CP", "Rajiv Chowk", "Delhi Central"));
        Location mumbai = ensureLocation("Bandra West", "Mumbai Suburban", "Maharashtra", "Andheri", "WARD", "400050", "LGD-27-518-02", 19.0596, 72.8295, "BMC H-West Ward", "2022–2027", false, List.of("Bombay", "Bandra"));
        Location bengaluru = ensureLocation("Indiranagar", "Bengaluru Urban", "Karnataka", "Bangalore East", "WARD", "560038", "LGD-29-572-04", 12.9784, 77.6408, "BBMP East Zone", "2022–2027", true, List.of("Bangalore", "Indira Nagar"));
        Location noida = ensureLocation("Sector 62", "Gautam Buddha Nagar", "Uttar Pradesh", "Dadri", "WARD", "201309", "LGD-09-141-03", 28.6279, 77.3649, "Noida Authority", null, false, List.of("Noida Sec 62"));
        Location kolkata = ensureLocation("Salt Lake Sector V", "North 24 Parganas", "West Bengal", "Bidhannagar", "WARD", "700091", "LGD-19-337-05", 22.5735, 88.4331, "Bidhannagar Municipal Corp", null, false, List.of("Calcutta", "Bidhannagar", "Salt Lake"));
        Location chennai = ensureLocation("T Nagar", "Chennai", "Tamil Nadu", "Mambalam", "WARD", "600017", "LGD-33-603-07", 13.0418, 80.2341, "Greater Chennai Corporation", "2022–2027", true, List.of("Madras", "Thyagaraya Nagar"));
        Location hyderabad = ensureLocation("Madhapur", "Rangareddy", "Telangana", "Serilingampally", "WARD", "500081", "LGD-36-537-02", 17.4483, 78.3915, "GHMC West Zone", null, false, List.of("Kavuri Hills", "HITEC City"));
        Location jaipur = ensureLocation("Civil Lines", "Jaipur", "Rajasthan", "Jaipur", "WARD", "302006", "LGD-08-110-01", 26.9048, 75.7873, "Jaipur Municipal Corp", null, false, List.of("Pink City"));
        Location patna = ensureLocation("Kankarbagh", "Patna", "Bihar", "Patna Sadar", "WARD", "800020", "LGD-10-212-03", 25.5941, 85.1574, "Patna Municipal Corp", null, false, List.of("Pataliputra"));

        // Backfill missing issueCode or location fields on any pre-existing records from earlier runs
        backfillExistingIssues(pwd, water, san, elec, drain, edu, gen);

        // 4. Seed Community Groups
        CommunityGroup greenOdisha = ensureGroup("Green Brahmapur Collective", "NGO-OD-2023-412", "Local citizen volunteers restoring cleanliness, solar lights, and school safety across Ganjam district.", brahmapur, communityUser, 42);
        CommunityGroup swachhDelhi = ensureGroup("Swachh Delhi Citizen Force", "NGO-DL-2022-189", "Youth & resident welfare group tackling garbage hotspots and broken footpaths.", delhi, communityUser, 65);
        CommunityGroup cleanBlr = ensureGroup("Indiranagar Civic Care", "NGO-KA-2021-904", "Community-led drain desilting, pothole patching, and streetlight audits.", bengaluru, communityUser, 38);

        // 5. Seed Historical & Live Issues (2022–2026) only if few issues exist
        if (issueRepository.count() <= 3) {
            int nowYear = Year.now().getValue();
            LocalDateTime now = LocalDateTime.now();

            // Brahmapur (also searchable via "Berhampur") — shows Govt vs Community vs Pending
            Issue b1 = createSeedIssue("Damaged culvert & severe waterlogging near MKCG Gate", "Every rain submerges the hospital approach road making ambulance movement risky. Needs immediate drain desilting and slab repair.", IssueCategory.DRAINAGE, IssueStatus.IN_PROGRESS, ResolutionSource.PENDING, IssuePriority.CRITICAL, brahmapur, drain, citizen, verifier, null, now.minusDays(8), null, null, null);
            Issue b2 = createSeedIssue("Cracked roof slab in Govt Upper Primary School Room 3", "Seepage and falling plaster spotted inside classroom used by 45 children. Requires structural inspection and waterproofing.", IssueCategory.SCHOOL_SAFETY, IssueStatus.PENDING, ResolutionSource.PENDING, IssuePriority.CRITICAL, brahmapur, edu, citizen, null, null, now.minusDays(22), null, null, null); // SLA eligible!
            Issue b3 = createSeedIssue("Broken LED streetlights along Engineering School Road", "12 poles remain dark after 6:30 PM affecting commuters and students returning from evening classes.", IssueCategory.STREETLIGHT, IssueStatus.RESOLVED, ResolutionSource.GOVERNMENT_RESOLVED, IssuePriority.HIGH, brahmapur, elec, citizen, verifier, officer, now.minusDays(34), now.minusDays(29), "Replaced 12 faulty LED drivers and repaired underground feeder cable.", null);
            Issue b4 = createSeedIssue("Garbage dump cleared beside Kamapalli Market", "Commercial organic waste piled for over 3 weeks; local youth group cleared dump, installed 4 segregated bins, and painted awareness mural.", IssueCategory.GARBAGE, IssueStatus.RESOLVED, ResolutionSource.COMMUNITY_RESOLVED, IssuePriority.HIGH, brahmapur, san, citizen, verifier, communityUser, now.minusDays(65), now.minusDays(42), "Community volunteers removed 2.4 tonnes of waste and deployed segregated bins.", greenOdisha);

            // Historical multi-year issues (for 5-year chart!)
            createSeedIssue("Main Bazar drinking water pipeline replacement", "Frequent leakages and low pressure fixed via HDPE pipe replacement.", IssueCategory.WATER, IssueStatus.RESOLVED, ResolutionSource.GOVERNMENT_RESOLVED, IssuePriority.HIGH, brahmapur, water, citizen, verifier, officer, now.withYear(nowYear - 1).minusDays(10), now.withYear(nowYear - 1).minusDays(2), "Full 400m line replaced and pressure tested.", null);
            createSeedIssue("Park footpath & open drain cleaning drive", "Residents cleared blocked monsoon drains before July rains.", IssueCategory.DRAINAGE, IssueStatus.RESOLVED, ResolutionSource.COMMUNITY_RESOLVED, IssuePriority.MEDIUM, brahmapur, drain, citizen, verifier, communityUser, now.withYear(nowYear - 1).minusDays(40), now.withYear(nowYear - 1).minusDays(34), "Cleared 180m stormwater channel via weekend volunteer drive.", greenOdisha);
            createSeedIssue("Resurfacing of Station Square approach road", "Deep monsoon potholes repaired under annual road maintenance.", IssueCategory.ROAD, IssueStatus.RESOLVED, ResolutionSource.GOVERNMENT_RESOLVED, IssuePriority.HIGH, bhubaneswar, pwd, citizen, verifier, officer, now.withYear(nowYear - 2).minusDays(25), now.withYear(nowYear - 2).minusDays(15), "Hot-mix bituminous carpet laid across 650m stretch.", null);
            createSeedIssue("Solar streetlights installed at village school lane", "Evening illumination restored for 120+ families.", IssueCategory.STREETLIGHT, IssueStatus.RESOLVED, ResolutionSource.COMMUNITY_RESOLVED, IssuePriority.MEDIUM, cuttack, elec, citizen, verifier, communityUser, now.withYear(nowYear - 3).minusDays(18), now.withYear(nowYear - 3).minusDays(10), "8 solar poles installed with resident micro-contributions.", greenOdisha);
            createSeedIssue("Community handpump restoration near Ward 14", "Handpump non-functional since summer, restored with new cylinder assembly.", IssueCategory.WATER, IssueStatus.RESOLVED, ResolutionSource.GOVERNMENT_RESOLVED, IssuePriority.MEDIUM, patna, water, citizen, verifier, officer, now.withYear(nowYear - 4).minusDays(30), now.withYear(nowYear - 4).minusDays(23), "Jal Board team replaced riser pipe and cylinder.", null);

            // Live India-wide open issues
            createSeedIssue("Severe Potholes causing traffic hazard near Metro Gate 2", "Multiple deep potholes after rains causing slow traffic and two-wheeler skids during peak office hours.", IssueCategory.ROAD, IssueStatus.IN_PROGRESS, ResolutionSource.PENDING, IssuePriority.HIGH, noida, pwd, citizen, verifier, null, now.minusDays(5), null, null, null);
            createSeedIssue("Major drinking water pipeline burst flooding Main Street", "Clean municipal water overflowing for 12 hours while residential blocks 4B-6C have zero supply pressure.", IssueCategory.WATER, IssueStatus.VERIFIED, ResolutionSource.PENDING, IssuePriority.CRITICAL, bengaluru, water, citizen, verifier, null, now.minusDays(19), null, null, null); // SLA eligible!
            createSeedIssue("Illegal garbage accumulation near Govt Primary School", "Uncollected commercial waste creating foul smell and health risk near school gate.", IssueCategory.GARBAGE, IssueStatus.RESOLVED, ResolutionSource.COMMUNITY_RESOLVED, IssuePriority.HIGH, delhi, san, citizen, verifier, communityUser, now.minusDays(30), now.minusDays(21), "Swachh Delhi volunteers cleared site and coordinated daily pickup.", swachhDelhi);
            createSeedIssue("Defective LED streetlights along Sector Ring Road", "8 poles completely dark after 7 PM creating safety concern for pedestrians.", IssueCategory.STREETLIGHT, IssueStatus.VERIFIED, ResolutionSource.PENDING, IssuePriority.HIGH, mumbai, elec, citizen, verifier, null, now.minusDays(3), null, null, null);
            createSeedIssue("Collapsed concrete slab over pedestrian stormwater drain", "Open 6-foot drain on footpath poses urgent falling hazard to pedestrians.", IssueCategory.DRAINAGE, IssueStatus.PENDING, ResolutionSource.PENDING, IssuePriority.CRITICAL, chennai, drain, citizen, null, null, now.minusDays(1), null, null, null);
            createSeedIssue("Overflowing waste transfer point behind IT Park", "Needs daily compactor truck scheduling and CCTV deterrence.", IssueCategory.GARBAGE, IssueStatus.RESOLVED, ResolutionSource.GOVERNMENT_RESOLVED, IssuePriority.MEDIUM, hyderabad, san, citizen, verifier, officer, now.minusDays(14), now.minusDays(10), "GHMC deployed evening compactor route and cleared backlog.", null);
            createSeedIssue("Broken water valve near Civil Lines Bus Stop", "Constant seepage weakening asphalt road edges.", IssueCategory.WATER, IssueStatus.PENDING, ResolutionSource.PENDING, IssuePriority.MEDIUM, jaipur, water, citizen, null, null, now.minusDays(2), null, null, null);
            createSeedIssue("Uneven footpath tiles outside Bidhannagar Metro", "Hazardous walking path for senior citizens during peak hours.", IssueCategory.ROAD, IssueStatus.IN_PROGRESS, ResolutionSource.PENDING, IssuePriority.MEDIUM, kolkata, pwd, citizen, verifier, null, now.minusDays(7), null, null, null);

            // Seed comments on flagship issues
            commentRepository.save(IssueComment.builder().issue(b1).author(verifier).content("Site inspected on Monday morning. Pump truck dispatched to drain standing water before culvert repair.").createdAt(now.minusDays(4)).build());
            commentRepository.save(IssueComment.builder().issue(b2).author(citizen).content("Over 20 days since report. Our local community group is ready to assist if immediate repair is delayed.").createdAt(now.minusDays(2)).build());
            commentRepository.save(IssueComment.builder().issue(b3).author(officer).content("All 12 streetlights tested post-repair and verified operational at 7:00 PM.").createdAt(now.minusDays(29)).build());
            commentRepository.save(IssueComment.builder().issue(b4).author(communityUser).content("Thank you to all 38 volunteers who joined the Saturday cleanup drive!").createdAt(now.minusDays(42)).build());

            log.info("Seeded comprehensive PublicVoice NewIndia dataset successfully.");
        }
    }

    private void syncEnumCheckConstraints() {
        String[][] updates = {
            {"UPDATE issues SET status = 'PENDING' WHERE status = 'PENDING_VERIFICATION'"},
            {"UPDATE issue_timeline SET status = 'PENDING' WHERE status = 'PENDING_VERIFICATION'"},
            {"UPDATE issue_timeline SET previous_status = 'PENDING' WHERE previous_status = 'PENDING_VERIFICATION'"},
            {"ALTER TABLE IF EXISTS issues DROP CONSTRAINT IF EXISTS issues_category_check"},
            {"ALTER TABLE IF EXISTS issues ADD CONSTRAINT issues_category_check CHECK (category IN ('ROAD','WATER','GARBAGE','STREETLIGHT','DRAINAGE','SCHOOL_SAFETY','OTHER'))"},
            {"ALTER TABLE IF EXISTS issues DROP CONSTRAINT IF EXISTS issues_status_check"},
            {"ALTER TABLE IF EXISTS issues ADD CONSTRAINT issues_status_check CHECK (status IN ('PENDING','VERIFIED','IN_PROGRESS','RESOLVED','REJECTED'))"},
            {"ALTER TABLE IF EXISTS issues DROP CONSTRAINT IF EXISTS issues_resolution_source_check"},
            {"ALTER TABLE IF EXISTS issues ADD CONSTRAINT issues_resolution_source_check CHECK (resolution_source IN ('GOVERNMENT_RESOLVED','COMMUNITY_RESOLVED','PENDING'))"},
            {"ALTER TABLE IF EXISTS issues DROP CONSTRAINT IF EXISTS issues_priority_check"},
            {"ALTER TABLE IF EXISTS issues ADD CONSTRAINT issues_priority_check CHECK (priority IN ('LOW','MEDIUM','HIGH','CRITICAL'))"},
            {"ALTER TABLE IF EXISTS issue_timeline DROP CONSTRAINT IF EXISTS issue_timeline_status_check"},
            {"ALTER TABLE IF EXISTS issue_timeline DROP CONSTRAINT IF EXISTS issue_timeline_previous_status_check"},
            {"ALTER TABLE IF EXISTS users DROP CONSTRAINT IF EXISTS users_role_check"},
            {"ALTER TABLE IF EXISTS users ADD CONSTRAINT users_role_check CHECK (role IN ('CITIZEN','VERIFIER','OFFICER','COMMUNITY','ADMIN'))"}
        };
        for (String[] sql : updates) {
            try {
                jdbcTemplate.execute(sql[0]);
            } catch (Exception e) {
                log.debug("Constraint sync skipped for [{}]: {}", sql[0], e.getMessage());
            }
        }
        log.info("Synchronized PostgreSQL enum check constraints.");
    }

    private User ensureUser(String email, String fullName, Role role) {
        return userRepository.findByEmail(email).orElseGet(() ->
            userRepository.save(User.builder()
                .email(email)
                .fullName(fullName)
                .password(passwordEncoder.encode("password123"))
                .role(role)
                .build())
        );
    }

    private Department ensureDept(String code, String name, String desc, String officer, String email, String phone, int slaHours) {
        return departmentRepository.findByCode(code)
            .or(() -> departmentRepository.findByNameIgnoreCase(name))
            .map(existing -> {
                if (existing.getCode() == null) existing.setCode(code);
                if (existing.getDescription() == null) existing.setDescription(desc);
                if (existing.getNodalOfficer() == null) existing.setNodalOfficer(officer);
                if (existing.getContactEmail() == null) existing.setContactEmail(email);
                if (existing.getContactPhone() == null) existing.setContactPhone(phone);
                if (existing.getSlaHours() == null) existing.setSlaHours(slaHours);
                return departmentRepository.save(existing);
            })
            .orElseGet(() -> departmentRepository.save(Department.builder()
                .code(code).name(name).description(desc).nodalOfficer(officer)
                .contactEmail(email).contactPhone(phone).slaHours(slaHours).build()));
    }

    private Location ensureLocation(
        String name, String district, String state, String block, String type,
        String pinCode, String lgdCode, double lat, double lng,
        String adminLabel, String tenure, boolean verified, List<String> aliases
    ) {
        Location loc = locationRepository.findByLgdCode(lgdCode)
            .or(() -> locationRepository.findByNameIgnoreCase(name))
            .map(existing -> {
                if (existing.getState() == null) existing.setState(state);
                if (existing.getBlock() == null) existing.setBlock(block);
                if (existing.getLocationType() == null) existing.setLocationType(type);
                if (existing.getLgdCode() == null) existing.setLgdCode(lgdCode);
                if (existing.getLatitude() == null) existing.setLatitude(lat);
                if (existing.getLongitude() == null) existing.setLongitude(lng);
                if (existing.getAdministrationLabel() == null) existing.setAdministrationLabel(adminLabel);
                if (existing.getTenurePeriod() == null) existing.setTenurePeriod(tenure);
                if (existing.getRecordsVerified() == null) existing.setRecordsVerified(verified);
                return locationRepository.save(existing);
            })
            .orElseGet(() -> locationRepository.save(Location.builder()
                .name(name).district(district).state(state).block(block)
                .locationType(type).pinCode(pinCode).lgdCode(lgdCode)
                .latitude(lat).longitude(lng)
                .administrationLabel(adminLabel).tenurePeriod(tenure)
                .recordsVerified(verified).build()));

        for (String alias : aliases) {
            if (aliasRepository.findByAliasNameIgnoreCase(alias).isEmpty()) {
                aliasRepository.save(LocationAlias.builder().aliasName(alias).location(loc).build());
            }
        }
        return loc;
    }

    private CommunityGroup ensureGroup(String name, String reg, String desc, Location loc, User leader, int volunteers) {
        return groupRepository.findByNameIgnoreCase(name).orElseGet(() ->
            groupRepository.save(CommunityGroup.builder()
                .name(name).registrationNumber(reg).description(desc)
                .location(loc).leader(leader).activeVolunteers(volunteers)
                .contactEmail(leader.getEmail()).verified(true).build())
        );
    }

    private Issue createSeedIssue(
        String title, String desc, IssueCategory cat, IssueStatus status, ResolutionSource source,
        IssuePriority priority, Location loc, Department dept, User reporter, User verifier, User resolver,
        LocalDateTime reportedAt, LocalDateTime resolvedAt, String resNotes, CommunityGroup group
    ) {
        Issue issue = Issue.builder()
            .title(title)
            .description(desc)
            .category(cat)
            .status(status)
            .resolutionSource(source)
            .priority(priority)
            .location(loc)
            .latitude(loc.getLatitude())
            .longitude(loc.getLongitude())
            .assignedDepartment(dept)
            .reporter(reporter)
            .verifiedBy(verifier)
            .verifiedAt(verifier != null ? reportedAt.plusDays(1) : null)
            .resolvedBy(resolver)
            .resolvedAt(resolvedAt)
            .resolutionNotes(resNotes)
            .aiCategorySuggestion(cat.name())
            .supportCount(new Random(title.hashCode()).nextInt(48) + 6)
            .adoptedByGroupId(group != null ? group.getId() : null)
            .adoptedByGroupName(group != null ? group.getName() : null)
            .administrationLabel(loc.getAdministrationLabel())
            .tenurePeriod(loc.getTenurePeriod())
            .evidenceRecordVerified(Boolean.TRUE.equals(loc.getRecordsVerified()) && status == IssueStatus.RESOLVED)
            .reportedAt(reportedAt)
            .build();
        issue = issueRepository.save(issue);
        issue.setIssueCode(String.format("PV-%d-%04d", reportedAt.getYear(), issue.getId()));
        issue = issueRepository.save(issue);

        timelineRepository.save(IssueTimeline.builder()
            .issue(issue).previousStatus(null).status(IssueStatus.PENDING).actionType("REPORTED")
            .notes("Reported by " + reporter.getFullName() + " • Assigned to " + dept.getName())
            .actionBy(reporter).timestamp(reportedAt).build());

        if (verifier != null) {
            timelineRepository.save(IssueTimeline.builder()
                .issue(issue).previousStatus(IssueStatus.PENDING).status(IssueStatus.VERIFIED).actionType("VERIFIED")
                .notes("On-site details verified as legitimate by " + verifier.getFullName())
                .actionBy(verifier).timestamp(reportedAt.plusDays(1)).build());
        }
        if (group != null && status == IssueStatus.RESOLVED) {
            timelineRepository.save(IssueTimeline.builder()
                .issue(issue).previousStatus(IssueStatus.VERIFIED).status(IssueStatus.IN_PROGRESS).actionType("COMMUNITY_ADOPTED")
                .notes("Adopted by community group '" + group.getName() + "'")
                .actionBy(resolver).timestamp(reportedAt.plusDays(2)).build());

            projectRepository.save(CommunityProject.builder()
                .issue(issue).group(group).status("VERIFIED_COMPLETE")
                .volunteerCount(Math.max(10, group.getActiveVolunteers() / 2))
                .progressNotes(resNotes)
                .startedAt(reportedAt.plusDays(2))
                .completedAt(resolvedAt)
                .updatedAt(resolvedAt)
                .build());
        } else if (status == IssueStatus.IN_PROGRESS) {
            timelineRepository.save(IssueTimeline.builder()
                .issue(issue).previousStatus(IssueStatus.VERIFIED).status(IssueStatus.IN_PROGRESS).actionType("STATUS_CHANGED")
                .notes("Work crew dispatched by " + dept.getName())
                .actionBy(verifier != null ? verifier : reporter).timestamp(reportedAt.plusDays(2)).build());
        }
        if (status == IssueStatus.RESOLVED && resolvedAt != null) {
            String src = source == ResolutionSource.COMMUNITY_RESOLVED ? "Community Group" : "Government Authority";
            timelineRepository.save(IssueTimeline.builder()
                .issue(issue).previousStatus(IssueStatus.IN_PROGRESS).status(IssueStatus.RESOLVED).actionType("RESOLVED")
                .notes("Resolved by " + src + (resNotes != null ? " — " + resNotes : ""))
                .actionBy(resolver != null ? resolver : reporter).timestamp(resolvedAt).build());
        }
        return issue;
    }

    private void backfillExistingIssues(Department pwd, Department water, Department san, Department elec, Department drain, Department edu, Department gen) {
        for (Issue i : issueRepository.findAll()) {
            boolean dirty = false;
            if (i.getIssueCode() == null) {
                int yr = i.getReportedAt() != null ? i.getReportedAt().getYear() : Year.now().getValue();
                i.setIssueCode(String.format("PV-%d-%04d", yr, i.getId()));
                dirty = true;
            }
            if (i.getPriority() == null) { i.setPriority(IssuePriority.MEDIUM); dirty = true; }
            if (i.getSupportCount() == null) { i.setSupportCount(0); dirty = true; }
            if (i.getAiSuspiciousFlag() == null) { i.setAiSuspiciousFlag(false); dirty = true; }
            if (i.getEvidenceRecordVerified() == null) { i.setEvidenceRecordVerified(false); dirty = true; }
            if (i.getLatitude() == null && i.getLocation() != null) { i.setLatitude(i.getLocation().getLatitude()); dirty = true; }
            if (i.getLongitude() == null && i.getLocation() != null) { i.setLongitude(i.getLocation().getLongitude()); dirty = true; }
            if (i.getAssignedDepartment() == null && i.getCategory() != null) {
                i.setAssignedDepartment(switch (i.getCategory()) {
                    case ROAD -> pwd;
                    case WATER -> water;
                    case GARBAGE -> san;
                    case STREETLIGHT -> elec;
                    case DRAINAGE -> drain;
                    case SCHOOL_SAFETY -> edu;
                    case OTHER -> gen;
                });
                dirty = true;
            }
            if (dirty) issueRepository.save(i);
        }
    }
}
