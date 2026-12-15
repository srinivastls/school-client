import React, {
  useMemo,
  useState,
} from "react";

import {
  FlatList,
  Modal,
  Pressable,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
  StyleSheet,
} from "react-native";

import {
  Avatar,
  Card,
  Divider,
  IconButton,
  Snackbar,
  
} from "react-native-paper";

import {
  useNavigation,
} from "@react-navigation/native";

import type {
  NativeStackNavigationProp,
} from "@react-navigation/native-stack";

import {useEffect} from "react";

import {
  RootStackParamList,
  RootStackScreenNames,
} from "../../types";

import {
  Colors,
  makeStyles,
  Metrics,
} from "../../theme";

import {
  useUserStore,
} from "../../store";
import { CommonScreens } from "../../navigation/modules";

import { principalServices } from "../../services/principalServices";
import { academicYearServices } from "../../services";


/* ============================================================
   TYPES
============================================================ */

type PrincipalTile = {
  title: string;

  subtitle: string;

  icon: string;

  iconBackground: string;

  iconColor: string;

  section:
    | "People & Users"
    | "Academics"
    | "Finance"
    | "Administration"
    | "Communication";

  onPress: () => void;
};


/* ============================================================
   COMPONENT
============================================================ */

const PrincipalDashboard = () => {

  const styles = useStyles();

  const navigation =
    useNavigation<
      NativeStackNavigationProp<
        RootStackParamList
      >
    >();


  /* ==========================================================
     RESPONSIVE
  ========================================================== */

  const { width } =
    useWindowDimensions();

  const isSmallScreen =
    width < 600;

  const isTablet =
    width >= 600 &&
    width < 1024;

  const isDesktop =
    width >= 1024;


  const horizontalPadding =
    isSmallScreen
      ? Metrics.x3
      : isTablet
        ? Metrics.x4
        : Metrics.x6;


  /* ==========================================================
     STORE
  ========================================================== */

  const user =
    useUserStore(
      state =>
        state.user
    );

  const logout =
    useUserStore(
      state =>
        state.logout
    );


  /* ==========================================================
     LOCAL STATE
  ========================================================== */

  const [
    showSnackbar,
    setShowSnackbar,
  ] =
    useState(false);

  const [
    snackbarText,
    setSnackbarText,
  ] =
    useState("");

  const [
    profileMenuVisible,
    setProfileMenuVisible,
  ] =
    useState(false);

  type DashboardFilter = "All" | PrincipalTile["section"];

  const [selectedFilter, setSelectedFilter] =
    useState<DashboardFilter>("All");

  const [summary, setSummary] = useState({
    totalStudents: 0,
    totalTeachers: 0,
    totalParents: 0,
    totalClasses: 0,
  });
  const [summaryLoading, setSummaryLoading] = useState(true);
  const [summaryError, setSummaryError] = useState("");
  const [summaryRetry, setSummaryRetry] = useState(0);

  useEffect(() => {
    if (!user || user.role !== "PRINCIPAL") return;

    let active = true;
    setSummaryLoading(true);
    setSummaryError("");

    const fetchPrincipalSummary = async () => {
      const failures: string[] = [];
      const getResponseData = (
        result: PromiseSettledResult<any>,
        label: string
      ) => {
        if (result.status === "rejected") {
          console.error(`Failed to load principal ${label}:`, result.reason);
          failures.push(label);
          return null;
        }

        return result.value;
      };

      const getItems = (response: any, key: string): any[] => {
        if (Array.isArray(response)) return response;
        if (Array.isArray(response?.[key])) return response[key];
        if (Array.isArray(response?.data)) return response.data;
        if (Array.isArray(response?.results)) return response.results;
        return [];
      };

      try {
        const [
          studentsResult,
          teachersResult,
          parentsResult,
          academicYearResult,
        ] = await Promise.allSettled([
          principalServices.getStudents(),
          principalServices.getTeachers(),
          principalServices.getParents(),
          academicYearServices.getCurrentAcademicYear(),
        ]);

        const studentsResponse = getResponseData(
          studentsResult,
          "students"
        );
        const teachersResponse = getResponseData(
          teachersResult,
          "teachers"
        );
        const parentsResponse = getResponseData(
          parentsResult,
          "parents"
        );
        const academicYearId = getResponseData(
          academicYearResult,
          "academic year"
        );

        let classesResponse = null;
        if (academicYearResult.status === "fulfilled") {
          try {
            classesResponse = await principalServices.getClasses(
              academicYearId || ""
            );
          } catch (error) {
            console.error("Failed to load principal classes:", error);
            failures.push("classes");
          }
        } else {
          failures.push("classes");
        }

        if (!active) return;

        setSummary({
          totalStudents: getItems(studentsResponse, "students").length,
          totalTeachers: getItems(teachersResponse, "teachers").length,
          totalParents: getItems(parentsResponse, "parents").length,
          totalClasses: getItems(classesResponse, "classes").length,
        });

        if (failures.length > 0) {
          setSummaryError(
            `Unable to load ${failures.join(", ")}. Tap here to retry.`
          );
        }
      } catch (error) {
        console.error("Failed to fetch principal summary:", error);
        if (active) {
          setSummaryError(
            "Unable to load dashboard totals. Tap here to retry."
          );
        }
      } finally {
        if (active) setSummaryLoading(false);
      }
    };

    fetchPrincipalSummary();

    return () => {
      active = false;
    };
  }, [summaryRetry, user]);


  /* ==========================================================
     AUTHORIZATION
  ========================================================== */

  if (!user) {

    return (
      <View
        style={
          styles.center
        }
      >
        <Text
          style={
            styles.errorText
          }
        >
          Session not found.
        </Text>
      </View>
    );

  }


  if (
    user.role !==
    "PRINCIPAL"
  ) {

    return (
      <View
        style={
          styles.center
        }
      >
        <Text
          style={
            styles.errorText
          }
        >
          You are not authorized to
          access the Principal Dashboard.
        </Text>
      </View>
    );

  }


  /* ==========================================================
     HELPERS
  ========================================================== */

  const comingSoon = (
    message: string
  ) => {

    setSnackbarText(
      message
    );

    setShowSnackbar(
      true
    );

  };


  const handleLogout = () => {

    setProfileMenuVisible(
      false
    );

    logout();

    navigation.reset({

      index: 0,

      routes: [
        {
          name:
            RootStackScreenNames.Login,
        },
      ],

    });

  };

  /* ==========================================================
     PRINCIPAL TILES
  ========================================================== */

  const tiles: PrincipalTile[] = [

    /* ========================================================
       PEOPLE & USERS
    ======================================================== */

    {
      title: "Students",

      subtitle:
        "View and manage students",

      icon:
        "school-outline",

      iconBackground:
        "#EEF2FF",

      iconColor:
        "#4F46E5",

      section:
        "People & Users",

      onPress: () => {

        navigation.navigate(
          RootStackScreenNames.PrincipalStudents
        );

      },

    },


    {
      title: "Teachers",

      subtitle:
        "Manage school teachers",

      icon:
        "human-male-board",

      iconBackground:
        "#EFFAF5",

      iconColor:
        "#16834B",

      section:
        "People & Users",

      onPress: () => {

        navigation.navigate(
          RootStackScreenNames.PrincipalTeachers
        );

      },

    },

    {
      title: "Teacher Attendance",
      subtitle: "View and manage teacher attendance",
      icon: "calendar-check",
      iconBackground: "#FFF6DF",
      iconColor: "#C26A09",
      section: "People & Users",
    onPress: () => {
        navigation.navigate(
          RootStackScreenNames.AdminTeacherAttendance as never
        );
    },
  },
  {
    title: "Leave Approvals",
      subtitle: "Review and manage leave requests",
      icon: "text-box-check-outline",
      iconBackground: "#EEF2FF",
    iconColor: "#1D4ED8",
      section: "Administration",
    onPress: () => {
        navigation.navigate(
          RootStackScreenNames.AdminLeaveApprovals as never
        );
    },
  },


    {
      title: "Parents",

      subtitle:
        "Manage parent accounts",

      icon:
        "account-group",

      iconBackground:
        "#FFF5ED",

      iconColor:
        "#C55A11",

      section:
        "People & Users",

      onPress: () => {

        navigation.navigate(
          RootStackScreenNames.PrincipalParents
        );

      },

    },

    {
      title: "import / Export",
      subtitle: "Import and export data in bulk",
      icon: "import",
      iconBackground: "#F0F9FF",
      iconColor: "#1D4ED8",
      section: "Administration",
      onPress: () => {
        navigation.navigate(
          RootStackScreenNames.ImportExport as never
        );
      },
    },
    {
      title: "ID Card Generation",
      subtitle: "Generate ID cards for students",
      icon: "card-account-details",
      iconBackground: "#F0F9FF",
      iconColor: "#1D4ED8",
      section: "Administration",
      onPress: () => {
        navigation.navigate(
          RootStackScreenNames.IdCardGeneration as never
        );
      },
    },


    {
      title: "School Admins",

      subtitle:
        "Manage school administrators",

      icon:
        "account-cog",

      iconBackground:
        "#EEF6FF",

      iconColor:
        "#2775CA",

      section:
        "People & Users",

      onPress: () => {

        navigation.navigate(
          RootStackScreenNames.AdminList
        );

      },

    },


    /* ========================================================
       ACADEMICS
    ======================================================== */

    {
      title: "Academic Years",

      subtitle:
        "Create and manage academic years",

      icon:
        "school",

      iconBackground:
        "#F1EEFF",

      iconColor:
        "#6D4AFF",

      section:
        "Academics",

      onPress: () => {

        navigation.navigate(
          RootStackScreenNames.PrincipalAcademicYearManagement
        );

      },

    },


    {
      title: "Classes",

      subtitle:
        "Manage classes and class structure",

      icon:
        "google-classroom",

      iconBackground:
        "#EEF2FF",

      iconColor:
        "#4F46E5",

      section:
        "Academics",

      onPress: () => {

        navigation.navigate(
          RootStackScreenNames.PrincipalClasses
        );

      },

    },


    {
      title: "Sections",

      subtitle:
        "Manage sections for each class",

      icon:
        "view-grid-outline",

      iconBackground:
        "#EEF6FF",

      iconColor:
        "#2775CA",

      section:
        "Academics",

      onPress: () => {

        navigation.navigate(
          RootStackScreenNames.SectionManagement
        );

      },

    },


    {
      title: "Class Teachers",

      subtitle:
        "Assign teachers to class sections",

      icon:
        "account-tie",

      iconBackground:
        "#EFFAF5",

      iconColor:
        "#16834B",

      section:
        "Academics",

      onPress: () => {

        navigation.navigate(
          RootStackScreenNames.PrincipalClassTeachers,
        );

      },

    },


    {
      title: "Student Promotion",

      subtitle:
        "Promote students to the next academic year",

      icon:
        "account-arrow-up-outline",

      iconBackground:
        "#FFF5ED",

      iconColor:
        "#C55A11",

      section:
        "Academics",

      onPress: () => {

        navigation.navigate(
          RootStackScreenNames.PromotionDemotion
        );

      },

    },


    {
      title: "Academics",

      subtitle:
        "School-wide academic reports",

      icon:
        "book-open-page-variant",

      iconBackground:
        "#F1EEFF",

      iconColor:
        "#6D4AFF",

      section:
        "Academics",

      onPress: () => {

        navigation.navigate(
          RootStackScreenNames.PrincipalAcademics
        );

      },

    },


    /* ========================================================
       FINANCE
    ======================================================== */

    {
      title: "Finance",

      subtitle:
        "School-wide financial reports",

      icon:
        "cash-multiple",

      iconBackground:
        "#EAF8F0",

      iconColor:
        "#16834B",

      section:
        "Finance",

      onPress: () => {

        navigation.navigate(
          RootStackScreenNames.PrincipalFinance
        );

      },

    },


    {
      title: "Fee Collection",

      subtitle:
        "View school fee collection",

      icon:
        "cash-check",

      iconBackground:
        "#FFF6DF",

      iconColor:
        "#B7791F",

      section:
        "Finance",

      onPress: () => {

        navigation.navigate(
          RootStackScreenNames.PrincipalFeeCollection
        );

      },

    },

    {
      title: "Fee Defaulters",
      subtitle: "View students with unpaid fees",
      icon: "cash-remove",
      iconBackground: "#FFE5E5",
      iconColor: "#D64545",
      section: "Finance",
      onPress: () => {
        navigation.navigate(CommonScreens.defaulters);
      },
    },


    /* ========================================================
       ADMINISTRATION
    ======================================================== */

    {
      title: "Complaints",

      subtitle:
        "Manage parent complaints",

      icon:
        "bullhorn-outline",

      iconBackground:
        "#FFF0F0",

      iconColor:
        "#D64545",

      section:
        "Administration",

      onPress: () => {
        navigation.navigate(
          RootStackScreenNames.PrincipalComplaints
        );

      },

    },


    {
      title: "School Settings",

      subtitle:
        "Configure school settings",

      icon:
        "cog-outline",

      iconBackground:
        "#EEF6FF",

      iconColor:
        "#2775CA",

      section:
        "Administration",

      onPress: () => {

        comingSoon(
          "School settings coming next."
        );

      },

    },

    {
      title: "Coupons",

      subtitle:
        "Create and manage school coupons",

      icon:
        "ticket-confirmation-outline",

      iconBackground:
        "#F3E8FF",

      iconColor:
        "#7E22CE",

      section:
        "Administration",

      onPress: () => {
        navigation.navigate(
          RootStackScreenNames.CouponList
        );
      },

    },


    {
      title: "Audit Logs",

      subtitle:
        "View all user activities",

      icon:
        "shield-search",

      iconBackground:
        "#F1EEFF",

      iconColor:
        "#6D4AFF",

      section:
        "Administration",

      onPress: () => {

        comingSoon(
          "Audit logs coming next."
        );

      },

    },


    /* ========================================================
       COMMUNICATION
    ======================================================== */

    {
      title: "Announcements",

      subtitle:
        "Send school announcements",

      icon:
        "bullhorn",

      iconBackground:
        "#FFF5ED",

      iconColor:
        "#C55A11",

      section:
        "Communication",

      onPress: () => {
        navigation.navigate(
          RootStackScreenNames.PrincipalAnnouncements
        );
      },

    },

  ];


  /* ==========================================================
     GROUP TILES
  ========================================================== */

  const groupedTiles = useMemo(() => {
  const sections = [
    "People & Users",
    "Academics",
    "Finance",
    "Administration",
    "Communication",
  ] as const;

  return sections
    .filter(
      section =>
        selectedFilter === "All" ||
        selectedFilter === section
    )
    .map(section => ({
      section,
      items: tiles.filter(
        tile => tile.section === section
      ),
    }));
}, [selectedFilter, tiles]);

const principalSummary = [
  {
    title: "Total Students",
    value: summaryLoading ? "..." : String(summary.totalStudents),
    icon: "school-outline",
    iconBackground: "#EEF2FF",
    iconColor: "#4F46E5",
  },
  {
    title: "Total Teachers",
    value: summaryLoading ? "..." : String(summary.totalTeachers),
    icon: "human-male-board",
    iconBackground: "#EFFAF5",
    iconColor: "#16834B",
  },
  {
    title: "Total Parents",
    value: summaryLoading ? "..." : String(summary.totalParents),
    icon: "account-group",
    iconBackground: "#FFF5ED",
    iconColor: "#C55A11",
  },
  {
    title: "Total Classes",
    value: summaryLoading ? "..." : String(summary.totalClasses),
    icon: "google-classroom",
    iconBackground: "#EEF6FF",
    iconColor: "#2775CA",
  },
];


const renderSummaryCard = (item: (typeof principalSummary)[number]) => {
  return (
    <Card style={styles.summaryCard}>
      <Card.Content style={styles.summaryCardContent}>
        <View
          style={[
            styles.summaryIconWrapper,
            {
              backgroundColor: item.iconBackground,
            },
          ]}
        >
          <Avatar.Icon
            size={42}
            icon={item.icon}
            color={item.iconColor}
            style={[
              styles.summaryIcon,
              {
                backgroundColor: item.iconBackground,
              },
            ]}
          />
        </View>

        <Text style={styles.summaryValue}>{item.value}</Text>

        <Text style={styles.summaryTitle}>{item.title}</Text>
      </Card.Content>
    </Card>
  );
};


  /* ==========================================================
     HEADER
  ========================================================== */

  const renderHeader =
    () => {

      return (
        <View>

          {/* ==================================================
              TOP NAVBAR
          ================================================== */}

          <View
            style={[
              styles.platformHeader,

              isDesktop &&
                styles.platformHeaderDesktop,
            ]}
          >

            {/* BRAND */}

            <View
              style={
                styles.platformBrand
              }
            >

              <Avatar.Icon
                size={
                  isSmallScreen
                    ? 42
                    : 48
                }
                icon="school"
                color="#FFFFFF"
                style={
                  styles.platformLogo
                }
              />


              <View
                style={
                  styles.platformBrandText
                }
              >

                <Text
                  style={
                    styles.platformName
                  }
                  numberOfLines={1}
                >
                  {
                    user.schoolName ||
                    "School Platform"
                  }
                </Text>


                <Text
                  style={
                    styles.platformSubtitle
                  }
                >
                  Principal Administration
                </Text>

              </View>

            </View>


            {/* ACTIONS */}

            <View
              style={
                styles.platformActions
              }
            >

              <IconButton
                icon="refresh"
                size={
                  isSmallScreen
                    ? 20
                    : 22
                }
                iconColor={
                  Colors.brandPrimary
                }
                onPress={() => {

                  comingSoon(
                    "Dashboard refresh will be available when reports are connected."
                  );

                }}
                style={
                  styles.refreshButton
                }
              />


              {/* PROFILE */}

              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => {

                  setProfileMenuVisible(
                    true
                  );

                }}
                style={[
                  styles.profileButton,

                  profileMenuVisible &&
                    styles.profileButtonActive,
                ]}
              >

                <Avatar.Text
                  size={
                    isSmallScreen
                      ? 38
                      : 42
                  }
                  label={
                    getInitials(
                      user.name
                    )
                  }
                  color="#FFFFFF"
                  style={
                    styles.profileAvatar
                  }
                />


                {!isSmallScreen ? (

                  <View
                    style={
                      styles.profileDetails
                    }
                  >

                    <Text
                      style={
                        styles.profileName
                      }
                      numberOfLines={1}
                    >
                      {
                        user.name ||
                        "Principal"
                      }
                    </Text>


                    <Text
                      style={
                        styles.profileRole
                      }
                    >
                      Principal
                    </Text>

                  </View>

                ) : null}


                <Text
                  style={
                    styles.profileArrow
                  }
                >
                  {
                    profileMenuVisible
                      ? "⌃"
                      : "⌄"
                  }
                </Text>

              </TouchableOpacity>

            </View>

          </View>


          {/* ==================================================
              GREETING
          ================================================== */}

          <View
            style={
              styles.dashboardHeading
            }
          >

            <View
              style={
                styles.greetingContainer
              }
            >

              <Text
                style={
                  styles.greeting
                }
              >
                Good{" "}
                {getGreeting()}
                ,{" "}
                {getFirstName(
                  user.name
                )} 👋
              </Text>


              <Text
                style={
                  styles.pageTitle
                }
              >
                Principal Dashboard
              </Text>


              <Text
                style={
                  styles.pageSubtitle
                }
              >
                Manage your school,
                people, academics,
                finance and daily
                operations from one place.
              </Text>

            </View>

          </View>


          {/* ==================================================
              SCHOOL INFO HERO
          ================================================== */}

          <Card
            style={
              styles.schoolHero
            }
          >

            <Card.Content>

              <View
                style={
                  styles.schoolHeroRow
                }
              >

                <View
                  style={
                    styles.schoolHeroText
                  }
                >

                  <Text
                    style={
                      styles.schoolHeroEyebrow
                    }
                  >
                    SCHOOL OVERVIEW
                  </Text>


                  <Text
                    style={
                      styles.schoolHeroTitle
                    }
                    numberOfLines={2}
                  >
                    {
                      user.schoolName ||
                      "School"
                    }
                  </Text>


                  <Text
                    style={
                      styles.schoolHeroSubtitle
                    }
                  >
                    School Code:{" "}
                    {
                      user.schoolCode ||
                      "Not available"
                    }
                  </Text>

                </View>


                <View
                  style={
                    styles.schoolHeroIconContainer
                  }
                >

                  <Avatar.Icon
                    size={62}
                    icon="school-outline"
                    color="#FFFFFF"
                    style={
                      styles.schoolHeroIcon
                    }
                  />

                </View>

              </View>

            </Card.Content>

          </Card>

          <View style={styles.summarySection}>
  <Text style={styles.summarySectionTitle}>
    School Summary
  </Text>

  {summaryError ? (
    <TouchableOpacity
      onPress={() =>
        setSummaryRetry((attempt) => attempt + 1)
      }
      style={{ paddingVertical: 8 }}
    >
      <Text style={{ color: "#B42318" }}>
        {summaryError}
      </Text>
    </TouchableOpacity>
  ) : null}

  <View style={styles.summaryGrid}>
    {principalSummary.map((item) => (
      <View
        key={item.title}
        style={styles.summaryWrapper}
      >
        {renderSummaryCard(item)}
      </View>
    ))}
  </View>
</View>

          {renderFilterBar()}

        </View>
      );

    };


  /* ==========================================================
     SECTION HEADER
  ========================================================== */

  const renderSectionHeading =
    (
      title: string,
      subtitle: string
    ) => {

      return (
        <View
          style={
            styles.sectionHeading
          }
        >

          <Text
            style={
              styles.sectionMainTitle
            }
          >
            {title}
          </Text>


          <Text
            style={
              styles.sectionSubtitle
            }
          >
            {subtitle}
          </Text>

        </View>
      );

    };


  /* ==========================================================
     TILE
  ========================================================== */

  
/* ==========================================================
   COMPACT TILE
========================================================== */

const renderTile = ({
  item,
}: {
  item: PrincipalTile;
}) => {
  return (
    <TouchableOpacity
      activeOpacity={0.78}
      onPress={item.onPress}
      style={styles.tileTouchable}
    >
      <Card
        style={styles.tile}
        mode="elevated"
      >
        <Card.Content style={styles.tileContent}>
          {/* Icon */}
          <View
            style={[
              styles.tileIconWrapper,
              {
                backgroundColor: item.iconBackground,
              },
            ]}
          >
            <Avatar.Icon
              size={42}
              icon={item.icon}
              color={item.iconColor}
              style={styles.tileIcon}
            />
          </View>

          {/* Title */}
          <Text
            style={styles.tileTitle}
            numberOfLines={2}
          >
            {item.title}
          </Text>
        </Card.Content>
      </Card>
    </TouchableOpacity>
  );
};


  /* ==========================================================
     SECTION LIST
  ========================================================== */

  const renderSection =
    ({
      section,
      items,
    }: {
      section:
        PrincipalTile["section"];

      items:
        PrincipalTile[];
    }) => {

      return (
        <View
          style={
            styles.sectionContainer
          }
        >

          {renderSectionHeading(
            section,
            getSectionSubtitle(
              section
            )
          )}


          <View
            style={[
              styles.tilesGrid,

              isSmallScreen &&
                styles.tilesGridMobile,
            ]}
          >

            {items.map(
              item => (

                <View
                  key={
                    item.title
                  }
                  style={[
                    styles.tileWrapper,

                    !isSmallScreen &&
                      styles.tileWrapperDesktop,
                  ]}
                >

                  {renderTile({
                    item,
                  })}

                </View>

              )
            )}

          </View>

        </View>
      );

    };


  /* ==========================================================
     PROFILE DROPDOWN
  ========================================================== */

  const renderProfileDropdown =
    () => {

      if (
        !profileMenuVisible
      ) {
        return null;
      }


      return (
        <Modal
          visible={
            profileMenuVisible
          }
          transparent
          animationType="fade"
          statusBarTranslucent
          onRequestClose={() => {

            setProfileMenuVisible(
              false
            );

          }}
        >

          <Pressable
            style={
              styles.modalOverlay
            }
            onPress={() => {

              setProfileMenuVisible(
                false
              );

            }}
          >

            <View
              style={[
                styles.profileDropdown,

                isSmallScreen
                  ? styles.profileDropdownMobile
                  : styles.profileDropdownDesktop,
              ]}
            >

              {/* PROFILE HEADER */}

              <View
                style={
                  styles.dropdownProfileHeader
                }
              >

                <Avatar.Text
                  size={46}
                  label={
                    getInitials(
                      user.name
                    )
                  }
                  color="#FFFFFF"
                  style={
                    styles.dropdownAvatar
                  }
                />


                <View
                  style={
                    styles.dropdownUserInfo
                  }
                >

                  <Text
                    style={
                      styles.dropdownUserName
                    }
                    numberOfLines={1}
                  >
                    {user.name}
                  </Text>


                  <Text
                    style={
                      styles.dropdownUserEmail
                    }
                    numberOfLines={1}
                  >
                    {user.email || ""}
                  </Text>


                  <Text
                    style={
                      styles.dropdownUserRole
                    }
                  >
                    Principal
                  </Text>

                </View>

              </View>


              <Divider
                style={
                  styles.dropdownDivider
                }
              />


              {/* PROFILE */}

              <TouchableOpacity
                activeOpacity={0.7}
                style={
                  styles.dropdownItem
                }
                onPress={() => {

                  setProfileMenuVisible(
                    false
                  );

                  comingSoon(
                    "Principal profile coming next."
                  );

                }}
              >

                <View
                  style={
                    styles.dropdownIconContainer
                  }
                >

                  <Text
                    style={
                      styles.dropdownIcon
                    }
                  >
                    👤
                  </Text>

                </View>


                <View
                  style={
                    styles.dropdownItemTextContainer
                  }
                >

                  <Text
                    style={
                      styles.dropdownItemTitle
                    }
                  >
                    Profile
                  </Text>


                  <Text
                    style={
                      styles.dropdownItemSubtitle
                    }
                  >
                    View your principal profile
                  </Text>

                </View>

              </TouchableOpacity>


              {/* LOGOUT */}

              <TouchableOpacity
                activeOpacity={0.7}
                style={[
                  styles.dropdownItem,
                  styles.logoutItem,
                ]}
                onPress={
                  handleLogout
                }
              >

                <View
                  style={[
                    styles.dropdownIconContainer,
                    styles.logoutIconContainer,
                  ]}
                >

                  <Text
                    style={[
                      styles.dropdownIcon,
                      styles.logoutIcon,
                    ]}
                  >
                    ↪
                  </Text>

                </View>


                <View
                  style={
                    styles.dropdownItemTextContainer
                  }
                >

                  <Text
                    style={[
                      styles.dropdownItemTitle,
                      styles.logoutTitle,
                    ]}
                  >
                    Logout
                  </Text>


                  <Text
                    style={
                      styles.dropdownItemSubtitle
                    }
                  >
                    Sign out of this account
                  </Text>

                </View>

              </TouchableOpacity>

            </View>

          </Pressable>

        </Modal>
      );

    };


    const filterOptions: DashboardFilter[] = [
  "All",
  "People & Users",
  "Academics",
  "Finance",
  "Administration",
  "Communication",
];

const filteredTiles = useMemo(() => {
  if (selectedFilter === "All") {
    return tiles;
  }

  return tiles.filter(
    tile => tile.section === selectedFilter
  );
}, [selectedFilter, tiles]);


const renderTilesGrid = (items: PrincipalTile[]) => {
  return (
    <View
      style={[
        styles.tilesGrid,
        isSmallScreen && styles.tilesGridMobile,
      ]}
    >
      {items.map(item => (
        <View
          key={item.title}
          style={[
            styles.tileWrapper,
            !isSmallScreen &&
              styles.tileWrapperDesktop,
          ]}
        >
          {renderTile({ item })}
        </View>
      ))}
    </View>
  );
};

const renderFilterBar = () => {
  return (
    <View style={styles.filterContainer}>
      <Text style={styles.filterTitle}>
        Quick Access
      </Text>

      <FlatList
        data={filterOptions}
        horizontal
        showsHorizontalScrollIndicator={false}
        keyExtractor={item => item}
        contentContainerStyle={styles.filterList}
        renderItem={({ item }) => {
          const isActive =
            selectedFilter === item;

          return (
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => setSelectedFilter(item)}
              style={[
                styles.filterChip,
                isActive && styles.filterChipActive,
              ]}
            >
              <Text
                style={[
                  styles.filterChipText,
                  isActive &&
                    styles.filterChipTextActive,
                ]}
              >
                {item}
              </Text>
            </TouchableOpacity>
          );
        }}
      />
    </View>
  );
};


  /* ==========================================================
     MAIN UI
  ========================================================== */

  return (
    <View
      style={
        styles.page
      }
    >

      <FlatList
  data={filteredTiles}
  keyExtractor={item => item.title}
  numColumns={3}
  renderItem={({ item }) => (
    <View style={styles.tileWrapper}>
      {renderTile({ item })}
    </View>
  )}
  ListHeaderComponent={renderHeader}
  showsVerticalScrollIndicator={false}
  contentContainerStyle={[
    styles.listContent,
    {
      paddingHorizontal: horizontalPadding,
    },
  ]}
/>


      {renderProfileDropdown()}


      <Snackbar
        visible={
          showSnackbar
        }
        onDismiss={() => {

          setShowSnackbar(
            false
          );

        }}
        duration={
          2500
        }
        style={
          styles.snackbar
        }
      >
        {snackbarText}
      </Snackbar>

    </View>
  );

};


/* ============================================================
   SECTION SUBTITLES
============================================================ */

const getSectionSubtitle = (
  section:
    PrincipalTile["section"]
) => {

  switch (section) {

    case "People & Users":

      return (
        "Manage students, teachers, parents and administrators."
      );


    case "Academics":

      return (
        "Manage academic years, classes, sections, teachers and student progression."
      );


    case "Finance":

      return (
        "Manage school finances and fee collection."
      );


    case "Administration":

      return (
        "Manage school operations, settings and activity."
      );


    case "Communication":

      return (
        "Keep your school community informed."
      );


    default:

      return "";

  }

};


/* ============================================================
   INITIALS
============================================================ */

const getInitials = (
  name?: string | null
) => {

  if (!name) {
    return "P";
  }


  const parts =
    name
      .trim()
      .split(/\s+/)
      .filter(Boolean);


  if (
    parts.length === 1
  ) {

    return parts[0]
      .slice(0, 2)
      .toUpperCase();

  }


  return (
    parts[0][0] +
    parts[
      parts.length - 1
    ][0]
  ).toUpperCase();

};


/* ============================================================
   FIRST NAME
============================================================ */

const getFirstName = (
  name?: string | null
) => {

  if (!name) {
    return "Principal";
  }


  return name
    .trim()
    .split(/\s+/)[0];

};


/* ============================================================
   GREETING
============================================================ */

const getGreeting = () => {

  const hour =
    new Date().getHours();


  if (
    hour < 12
  ) {
    return "morning";
  }


  if (
    hour < 17
  ) {
    return "afternoon";
  }


  return "evening";

};


/* ============================================================
   STYLES
============================================================ */

function useStyles() {
  return StyleSheet.create({

      /* ======================================================
         PAGE
      ====================================================== */

      page: {
        flex: 1,

        backgroundColor:
          "#F7F8FC",
      },


      listContent: {
        paddingTop:
          Metrics.x4,

        paddingBottom:
          Metrics.x8,
      },


      /* ======================================================
         TOP NAVBAR
      ====================================================== */

      platformHeader: {
        display: "none",
        minHeight: 72,

        paddingHorizontal:
          Metrics.x3,

        paddingVertical:
          Metrics.x2,

        flexDirection:
          "row",

        alignItems:
          "center",

        justifyContent:
          "space-between",

        backgroundColor:
          "#FFFFFF",

        borderWidth: 1,

        borderColor:
          "#E9EAF0",

        borderRadius: 16,

        marginBottom:
          Metrics.x5,

        elevation: 1,
      },


      platformHeaderDesktop: {
        minHeight: 76,
      },


      platformBrand: {
        flexDirection:
          "row" as const,

        alignItems:
          "center" as const,

        flex: 1,

        minWidth: 0,
      },

      
/* ======================================================
   COMPACT TILES GRID
====================================================== */

tilesGrid: {
  flexDirection: "row" as const,
  flexWrap: "wrap" as const,
  marginHorizontal: -4,
},

tilesGridMobile: {
  flexDirection: "row" as const,
  flexWrap: "wrap" as const,
},

tileWrapper: {
  width: "33.333%" as const,
},

tileWrapperDesktop: {
  width: "33.333%" as const,
},

tileTouchable: {
  marginHorizontal: 4,
  marginBottom: 8,
},

tile: {
  minHeight: 112,
  borderRadius: 16,
  backgroundColor: "#FFFFFF",
  borderWidth: 1,
  borderColor: "#E9EAF0",
  elevation: 1,
},

tileContent: {
  minHeight: 110,
  paddingVertical: 12,
  paddingHorizontal: 3,
  alignItems: "center" as const,
  justifyContent: "center" as const,
},

tileIconWrapper: {
  width: 54,
  height: 54,
  borderRadius: 16,
  alignItems: "center"  as const,
  justifyContent: "center" as const,
  marginBottom: 9,
},

tileIcon: {
  margin: 0 as const,
  backgroundColor: "transparent" as const,
},

tileTitle: {
  fontSize: 11,
  lineHeight: 15,
  fontWeight: "700" as const,
  color: "#171717",
  textAlign: "center" as const,
},

tileSubtitle: {
  display: "none",
},

tileTop: {
  display: "none",
},

tileArrow: {
  display: "none",
},


summarySection: {
  marginBottom: Metrics.x5,
},

summarySectionTitle: {
  fontSize: 20,
  fontWeight: "800" as const,
  color: "#171717",
  marginBottom: Metrics.x3,
},

summaryGrid: {
  flexDirection: "row" as const,
  flexWrap: "wrap" as const,
  marginHorizontal: -4,
},

summaryWrapper: {
  width: "25%",
  paddingHorizontal: 4,
  marginBottom: 8,
},

summaryCard: {
  borderRadius: 16,
  backgroundColor: "#FFFFFF",
  borderWidth: 1,
  borderColor: "#E9EAF0",
  elevation: 1,
  minHeight: 145,
},

summaryCardContent: {
  paddingVertical: 14,
  paddingHorizontal: 12,
  alignItems: "flex-start" as const,
},

summaryIconWrapper: {
  width: 46,
  height: 46,
  borderRadius: 14,
  alignItems: "center" as const,
  justifyContent: "center" as const,
  marginBottom: 10,
},

summaryIcon: {
  margin: 0 as const,
},

summaryValue: {
  fontSize: 25,
  fontWeight: "800" as const,
  color: "#171717",
  marginBottom: 3,
},

summaryTitle: {
  fontSize: 12,
  fontWeight: "600" as const,
  color: Colors.subtext,
},


      platformLogo: {
        backgroundColor:
          Colors.brandPrimary,

        marginRight:
          Metrics.x2,
      },


      platformBrandText: {
        flex: 1,

        minWidth: 0,
      },


      platformName: {
        fontSize: 16,

        fontWeight: "800" as const,

        color: "#171717",
      },


      platformSubtitle: {
        marginTop: 2,

        fontSize: 11,

        color:
          Colors.subtext,
      },


      platformActions: {
        flexDirection:
          "row" as const,

        alignItems:
          "center" as const,

        marginLeft:
          Metrics.x2,
      },


      refreshButton: {
        margin: 0,

        marginRight:
          Metrics.x1,
      },


      /* ======================================================
         PROFILE BUTTON
      ====================================================== */

      profileButton: {
        flexDirection:
          "row" as const,

        alignItems:
          "center" as const,

        paddingVertical:
          Metrics.x1,

        paddingHorizontal:
          Metrics.x1,

        borderRadius: 24,
      },


      profileButtonActive: {
        backgroundColor:
          "#F4F5F9",
      },


      profileAvatar: {
        backgroundColor:
          Colors.brandPrimary,
      },


      profileDetails: {
        marginLeft:
          Metrics.x2,

        maxWidth: 150,
      },


      profileName: {
        fontSize: 13,

        fontWeight: "700" as const,

        color: "#171717",
      },


      profileRole: {
        fontSize: 11,

        color:
          Colors.subtext,

        marginTop: 1,
      },


      profileArrow: {
        fontSize: 17,

        color:
          Colors.subtext,

        marginLeft:
          Metrics.x1,
      },


      /* ======================================================
         DASHBOARD HEADING
      ====================================================== */

      dashboardHeading: {
        marginBottom:
          Metrics.x5,
      },


      greetingContainer: {
        flex: 1,
      },


      greeting: {
        fontSize: 14,

        color:
          Colors.subtext,

        fontWeight: "600" as const,

        marginBottom:
          Metrics.x1,
      },


      pageTitle: {
        fontSize: 30,

        fontWeight: "800" as const,

        color: "#171717",
      },


      pageSubtitle: {
        marginTop:
          Metrics.x1,

        fontSize: 14,

        lineHeight: 21,

        color:
          Colors.subtext,

        maxWidth: 700,
      },


      /* ======================================================
         SCHOOL HERO
      ====================================================== */

      schoolHero: {
        marginBottom:
          Metrics.x6,

        borderRadius: 18,

        backgroundColor:
          Colors.brandPrimary,

        elevation: 2,
      },


      schoolHeroRow: {
        flexDirection:
          "row" as const,

        alignItems:
          "center" as const,

        justifyContent:
          "space-between" as const,
      },


      schoolHeroText: {
        flex: 1,

        paddingRight:
          Metrics.x3,
      },


      schoolHeroEyebrow: {
        fontSize: 10,

        fontWeight: "800" as const,

        letterSpacing: 1,

        color:
          "rgba(255,255,255,0.72)",

        marginBottom:
          Metrics.x1,
      },


      schoolHeroTitle: {
        fontSize: 23,

        fontWeight: "800" as const,

        color: "#FFFFFF",
      },


      schoolHeroSubtitle: {
        marginTop:
          Metrics.x1,

        fontSize: 13,

        color:
          "rgba(255,255,255,0.78)",
      },


      schoolHeroIconContainer: {
        width: 72,

        height: 72,

        borderRadius: 20,

        alignItems:
          "center" as const,

        justifyContent:
          "center" as const,

        backgroundColor:
          "rgba(255,255,255,0.14)",
      },


      schoolHeroIcon: {
        backgroundColor:
          "rgba(255,255,255,0.12)",
      },


      /* ======================================================
         SECTION
      ====================================================== */

      sectionContainer: {
        marginBottom:
          Metrics.x4,
      },


      sectionHeading: {
        marginBottom:
          Metrics.x3,

        paddingHorizontal:
          Metrics.x1,
      },


      sectionMainTitle: {
        fontSize: 20,

        fontWeight: "800" as const,

        color: "#171717",
      },


      sectionSubtitle: {
        fontSize: 13,

        color:
          Colors.subtext,

        marginTop: 3,

        lineHeight: 19,
      },


      

      tileTouchableDesktop: {
        flex: 1,
      },



      /* ======================================================
         PROFILE MODAL
      ====================================================== */

      modalOverlay: {
        flex: 1,

        backgroundColor:
          "rgba(0,0,0,0.08)",
      },


      profileDropdown: {
        position:
          "absolute",

        top: 82,

        right:
          Metrics.x4,

        width: 310,

        backgroundColor:
          "#FFFFFF",

        borderRadius: 18,

        borderWidth: 1,

        borderColor:
          "#E5E7EB",

        padding:
          Metrics.x2,

        elevation: 8,
      },


      profileDropdownMobile: {
        left:
          Metrics.x3,

        right:
          Metrics.x3,

        width:
          undefined,
      },


      profileDropdownDesktop: {},


      dropdownProfileHeader: {
        flexDirection:
          "row" as const,

        alignItems:
          "center" as const,

        padding:
          Metrics.x2,
      },


      dropdownAvatar: {
        backgroundColor:
          Colors.brandPrimary,
      },


      dropdownUserInfo: {
        flex: 1,

        marginLeft:
          Metrics.x2,
      },


      dropdownUserName: {
        fontSize: 15,

        fontWeight: "800" as const,

        color: "#171717",
      },


      dropdownUserEmail: {
        fontSize: 12,

        color:
          Colors.subtext,

        marginTop: 2,
      },


      dropdownUserRole: {
        fontSize: 11,

        color:
          Colors.brandPrimary,

        fontWeight: "700" as const,

        marginTop: 3,
      },


      dropdownDivider: {
        marginVertical:
          Metrics.x1,
      },


      dropdownItem: {
        flexDirection:
          "row" as const,

        alignItems:
          "center" as const,

        paddingVertical:
          Metrics.x2,

        paddingHorizontal:
          Metrics.x1,

        borderRadius: 12,
      },


      dropdownIconContainer: {
        width: 40,

        height: 40,

        borderRadius: 12,

        alignItems:
          "center" as const,

        justifyContent:
          "center" as const,

        backgroundColor:
          "#F3F4F6",
      },


      dropdownIcon: {
        fontSize: 18,
      },


      dropdownItemTextContainer: {
        flex: 1,

        marginLeft:
          Metrics.x2,
      },


      dropdownItemTitle: {
        fontSize: 14,

        fontWeight: "700" as const,

        color: "#171717",
      },


      dropdownItemSubtitle: {
        fontSize: 11,

        color:
          Colors.subtext,

        marginTop: 2,
      },


      logoutItem: {
        marginTop:
          Metrics.x1,

        backgroundColor:
          "#FFF5F5",
      },


      logoutIconContainer: {
        backgroundColor:
          "#FDECEC",
      },


      logoutIcon: {
        color:
          "#D64545",
      },


      logoutTitle: {
        color:
          "#D64545",
      },

      filterContainer: {
  marginBottom: Metrics.x5,
},

filterTitle: {
  fontSize: 16,
  fontWeight: "800" as const,
  color: "#171717",
  marginBottom: Metrics.x2,
},

filterList: {
  paddingVertical: Metrics.x1,
  gap: Metrics.x2,
},

filterChip: {
  paddingHorizontal: 16,
  paddingVertical: 10,
  borderRadius: 24,
  backgroundColor: "#FFFFFF",
  borderWidth: 1,
  borderColor: "#E5E7EB",
  marginRight: 8,
},

filterChipActive: {
  backgroundColor: Colors.brandPrimary,
  borderColor: Colors.brandPrimary,
},

filterChipText: {
  fontSize: 12,
  fontWeight: "700" as const,
  color: "#6B7280",
},

filterChipTextActive: {
  color: "#FFFFFF",
},

      /* ======================================================
         SNACKBAR
      ====================================================== */

      snackbar: {
        backgroundColor:
          Colors.errorBg,
      },


      /* ======================================================
         AUTH ERROR
      ====================================================== */

      center: {
        flex: 1,

        justifyContent:
          "center" as const,

        alignItems:
          "center" as const,

        padding:
          Metrics.x5,

        backgroundColor:
          "#F7F8FC",
      },


      errorText: {
        color:
          Colors.error,

        textAlign:
          "center" as const,

        fontSize: 16,
      },

    });

  }


export {
  PrincipalDashboard,
};