import { App } from '@capacitor/app';
import { LocalNotifications } from '@capacitor/local-notifications';
import { StatusBar, Style } from '@capacitor/status-bar';
import { SplashScreen } from '@capacitor/splash-screen';
import { Keyboard } from '@capacitor/keyboard';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import { Preferences } from '@capacitor/preferences';
import { AppIcon } from '@capacitor-community/app-icon';
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';
import { KeepAwake } from '@capacitor-community/keep-awake';

window.__cap = { App, LocalNotifications, StatusBar, Style, SplashScreen, Keyboard, Filesystem, Directory, Share, Preferences, AppIcon, Haptics, ImpactStyle, NotificationType, KeepAwake };
