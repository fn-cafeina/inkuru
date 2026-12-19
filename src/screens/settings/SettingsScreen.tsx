import { useEffect, useState, useSyncExternalStore } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Screen } from '@/components/Screen';
import { CounterRow } from '@/components/CounterRow';
import { SettingRow } from '@/components/SettingRow';
import { SettingSection } from '@/components/SettingSection';
import { SwitchRow } from '@/components/SwitchRow';
import { setDownloadConcurrency } from '@/downloads/manager';
import { TAB_BAR_CLEARANCE } from '@/navigation/FloatingTabBar';
import {
  DEFAULT_DOWNLOAD_CONCURRENCY,
  loadDownloadConcurrency,
  MAX_DOWNLOAD_CONCURRENCY,
  MIN_DOWNLOAD_CONCURRENCY,
  saveDownloadConcurrency,
} from '@/storage/downloadSettings';
import { useColors } from '@/theme/colors';
import {
  checkForUpdate,
  currentVersion,
  getUpdateState,
  setAutoCheck,
  subscribeUpdates,
} from '@/update/check';
import { openUpdate } from '@/update/flow';

export default function SettingsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const update = useSyncExternalStore(subscribeUpdates, getUpdateState);
  const [concurrency, setConcurrency] = useState(DEFAULT_DOWNLOAD_CONCURRENCY);
  const [viewportHeight, setViewportHeight] = useState(0);
  const [contentHeight, setContentHeight] = useState(0);

  // The floating tab bar overlaps the bottom of the list. Reserve its height
  // only when the content needs it, and switch scrolling off when the whole
  // list already fits: a short screen must not drag over empty space.
  const clearance = insets.bottom + TAB_BAR_CLEARANCE;
  const fits = viewportHeight > 0 && contentHeight <= viewportHeight;

  useEffect(() => {
    void loadDownloadConcurrency().then(setConcurrency);
  }, []);

  const changeConcurrency = (next: number) => {
    setConcurrency(next);
    setDownloadConcurrency(next);
    void saveDownloadConcurrency(next);
  };

  useEffect(() => {
    void checkForUpdate();
  }, []);

  const release = update.available;
  const subtitle = update.checking
    ? 'Buscando...'
    : update.failure !== null
      ? update.failure
      : release !== null
        ? `${release.tag} disponible`
        : 'Estás al día';
  const subtitleColor = update.checking
    ? undefined
    : update.failure !== null
      ? colors.notification
      : colors.accent;

  return (
    <Screen>
      <View className="flex-1" style={{ paddingTop: 16 }}>
        <ScrollView
          className="flex-1"
          scrollEnabled={!fits}
          onLayout={(event) => setViewportHeight(event.nativeEvent.layout.height)}
          onContentSizeChange={(_width, height) => setContentHeight(height)}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            flexGrow: 1,
            paddingHorizontal: 20,
            paddingBottom: fits ? 0 : clearance,
          }}
        >
        <SettingSection title="Actualizaciones" className="mt-0">
          <SwitchRow
            icon="bell"
            title="Buscar actualizaciones"
            subtitle="Al iniciar la app"
            value={update.autoCheck}
            onValueChange={(value) => void setAutoCheck(value)}
          />
          <SettingRow
            icon="download"
            iconColor={colors.accent}
            title="Buscar actualización"
            subtitle={subtitle}
            subtitleColor={subtitleColor}
            divider
            disabled={update.checking}
            onPress={release !== null ? openUpdate : () => void checkForUpdate(true)}
            trailing={
              release !== null && !update.checking ? (
                <View className="ml-1 flex-row items-center gap-0.5">
                  <Text
                    className="text-xs font-semibold tracking-wide"
                    style={{ color: colors.accent }}
                  >
                    Actualizar
                  </Text>
                  <Feather name="arrow-right" size={11} color={colors.accent} />
                </View>
              ) : null
            }
          />
        </SettingSection>

        <SettingSection title="Descargas">
          <CounterRow
            icon="layers"
            title="Simultáneas"
            subtitle="Capítulos a la vez"
            accessibilityLabel="descargas simultáneas"
            value={concurrency}
            min={MIN_DOWNLOAD_CONCURRENCY}
            max={MAX_DOWNLOAD_CONCURRENCY}
            onChange={changeConcurrency}
          />
        </SettingSection>

        <SettingSection title="Acerca de">
          <SettingRow
            icon="info"
            title={`Versión ${currentVersion()}`}
            subtitle="Inkuru"
          />
        </SettingSection>
        </ScrollView>
      </View>
    </Screen>
  );
}
