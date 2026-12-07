import React, { useContext, useEffect, useState } from 'react';

import { Spinner } from '@openedx/paragon';
import {
  Assignment, Calendar, EmojiEvents, Home, LmsBook, VideoCall,
} from '@openedx/paragon/icons';
import {
  Navigate, Outlet, Route, Routes, useLocation,
} from 'react-router-dom';
// Installed from package.json. Run npm install before lint/build if this stays unresolved.
// eslint-disable-next-line import/no-unresolved
import { MainHeader, Sidebar, SidebarProvider } from 'titaned-frontend-library';

import { getConfig } from '@edx/frontend-platform';
import { getAuthenticatedHttpClient } from '@edx/frontend-platform/auth';
import { useIntl } from '@edx/frontend-platform/i18n';
import { logError } from '@edx/frontend-platform/logging';
import { AppContext } from '@edx/frontend-platform/react';

import { NotFoundPage } from './account-settings';
import CustomAccountSettingsPage from './account-settings/CustomAccountSettingsPage';
// eslint-disable-next-line import/extensions
import customGetUserMenuItems from './library/utils/customGetUserMenuItems';
import getLearnerDashboardUrl from './library/utils/getLearnerDashboardUrl';
import IdVerificationPageSlot from './plugin-slots/IdVerificationPageSlot';
import messages from './messages';
import HeaderExtras, { headerUser } from './customHeaderExtras';
import { useSiteFeatures, withSiteFeatures } from './useSiteFeatures';

// Custom UI styles load after the stock Verawood styles (as in the previous
// version), so on equal specificity the custom rules win.
import('titaned-frontend-library/dist/index.css');
import('./styles/styles-overrides.scss');
import('./styles/custom-layout.scss');

// Design tokens for the custom UI are scoped to this class
// (tels-brand-openedx paragon/custom_account.scss).
const CUSTOM_UI_CLASS = 'tels-custom-account';

const DEFAULT_MENU_CONFIG = {
  enabled_re_sync: false,
  enable_switch_to_learner: false,
  enable_help_center: false,
  language_selector_is_enabled: false,
  notification_is_enabled: false,
  enabled_languages: [],
};

const fetchNavigationItems = async () => {
  try {
    const response = await getAuthenticatedHttpClient().get(`${getConfig().STUDIO_BASE_URL}/titaned/api/v1/menu-config/`);
    if (response.status !== 200) {
      throw new Error('Failed to fetch Navigation Items');
    }
    return response.data;
  } catch (error) {
    logError(error);
    return DEFAULT_MENU_CONFIG;
  }
};

const CustomLayoutShell = () => {
  const { authenticatedUser, config } = useContext(AppContext);
  const intl = useIntl();
  const location = useLocation();

  const [loadingSidebar, setLoadingSidebar] = useState(true);
  const [headerButtons, setHeaderButtons] = useState({});
  const [languageSelectorList, setLanguageSelectorList] = useState([]);
  const [userMenuItemsFromAPI, setUserMenuItemsFromAPI] = useState({});

  // Sidebar items open pages of the learner dashboard MFE.
  // Entries with a `feature` are sold features a site may not have (useSiteFeatures.js).
  const siteFeatures = useSiteFeatures();
  const sidebarItems = withSiteFeatures([
    {
      label: intl.formatMessage(messages.sidebarDashboardTitle),
      path: '/',
      icon: <Home />,
    },
    {
      label: intl.formatMessage(messages.sidebarMyCoursesTitle),
      path: '/my-courses',
      icon: <LmsBook />,
    },
    {
      label: intl.formatMessage(messages.sidebarMyAssessmentsTitle),
      path: '/assessments',
      feature: 'assessment_center',
      icon: <Assignment />,
    },
    {
      label: intl.formatMessage(messages.sidebarMyMeetingsTitle),
      path: '/meetings',
      feature: 'zoom_integration',
      icon: <VideoCall />,
    },
    {
      label: intl.formatMessage(messages.sidebarMyCalendarTitle),
      path: '/calendar',
      feature: 'calendar',
      icon: <Calendar />,
    },
    {
      label: intl.formatMessage(messages.sidebarMyAchievementsTitle),
      path: '/achievements',
      feature: 'gamification',
      icon: <EmojiEvents />,
    },
  ], siteFeatures);

  useEffect(() => {
    document.documentElement.classList.add(CUSTOM_UI_CLASS);
    document.body.classList.add(CUSTOM_UI_CLASS);
    return () => {
      document.documentElement.classList.remove(CUSTOM_UI_CLASS);
      document.body.classList.remove(CUSTOM_UI_CLASS);
    };
  }, []);

  useEffect(() => {
    const fetchUserMenu = async () => {
      try {
        const response = await getAuthenticatedHttpClient().get(
          `${getConfig().LMS_BASE_URL}/titaned/api/v1/user-dropdown-menu/`,
        );
        if (response.data) { setUserMenuItemsFromAPI(response.data); }
      } catch (err) {
        logError(err);
        setUserMenuItemsFromAPI({});
      }
    };
    fetchUserMenu();
  }, []);

  useEffect(() => {
    let isMounted = true;

    const fetchMenu = async () => {
      const menuConfig = await fetchNavigationItems();
      if (isMounted) {
        setHeaderButtons({
          reSync: menuConfig.enabled_re_sync || false,
          contextSwitcher: menuConfig.enable_switch_to_learner || false,
          help: menuConfig.enable_help_center || false,
          translation: menuConfig.language_selector_is_enabled || false,
          notification: menuConfig.notification_is_enabled || false,
        });
        setLanguageSelectorList(menuConfig.enabled_languages || []);
        setLoadingSidebar(false);
      }
    };

    fetchMenu();

    return () => {
      isMounted = false;
    };
  }, []);

  // Full name and profile picture, as the header shows them (customHeaderExtras.jsx).
  const updatedAuthenticatedUser = headerUser(authenticatedUser, userMenuItemsFromAPI);

  const userMenuItems = customGetUserMenuItems({
    intl,
    logoutUrl: config.LOGOUT_URL,
    authenticatedUser: updatedAuthenticatedUser,
    userMenuItemsFromAPI,
  });

  const handleLanguageChange = () => {
    window.location.reload();
  };

  const handleNavigate = (path) => {
    window.location.href = getLearnerDashboardUrl(path);
  };

  // /notifications used to be its own page; preferences now live at /#notifications.
  // AppProvider's BrowserRouter uses basename PUBLIC_PATH (/account), so the
  // location pathname here is "/notifications" (not "/account/notifications").
  // A dedicated <Route path="/notifications" element={<Navigate ... />} /> only
  // filled <Outlet /> with null (Navigate renders nothing) and never applied the
  // redirect in this nested Routes tree, leaving a blank page. Intercept here
  // instead so the shell itself redirects before rendering the layout.
  if (location.pathname.endsWith('/notifications')) {
    return (
      <Navigate
        to={{ pathname: '/', hash: '#notifications' }}
        replace
      />
    );
  }

  return (
    <div className={`app-container ${CUSTOM_UI_CLASS}`}>
      <SidebarProvider>
        <div className="header-container">
          <MainHeader
            logoUrl={config.LOGO_URL}
            authenticatedUser={updatedAuthenticatedUser}
            userMenuItems={userMenuItems}
            onLanguageChange={handleLanguageChange}
            headerButtons={headerButtons}
            languageSelectorList={languageSelectorList}
          />
          <HeaderExtras />
        </div>
        <div className="content-wrapper">
          <div className="sidebar-container">
            {loadingSidebar ? (
              <div
                className="sidebar-loading d-flex justify-content-center"
                role="status"
                aria-live="polite"
              >
                <Spinner
                  animation="border"
                  variant="primary"
                  screenReaderText={intl.formatMessage(messages.sidebarLoading)}
                />
              </div>
            ) : (
              <Sidebar
                buttons={sidebarItems}
                onNavigate={handleNavigate}
                presentPath={location.pathname}
              />
            )}
          </div>
          <div className="main-content">
            <div className="page-content">
              <main id="main" tabIndex={-1}>
                <Outlet />
              </main>
            </div>
          </div>
        </div>
      </SidebarProvider>
    </div>
  );
};

// Same routes as src/index.jsx, rendered in the custom shell with the custom pages.
// Notifications preferences live as #notifications on / (see CustomLayoutShell).
const CustomLayout = () => (
  <Routes>
    <Route element={<CustomLayoutShell />}>
      <Route path="/id-verification/*" element={<IdVerificationPageSlot />} />
      <Route path="/" element={<CustomAccountSettingsPage />} />
      <Route path="/notfound" element={<NotFoundPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Route>
  </Routes>
);

export default CustomLayout;
