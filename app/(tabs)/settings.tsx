import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Switch,
  ActivityIndicator,
} from 'react-native';
import { useNotion } from '../../hooks/useNotion';
import { NotionCard } from '../../components/NotionCard';
import { Colors, FontSize, Spacing, Radius } from '../../constants/theme';

export default function SettingsScreen() {
  const {
    isConnected,
    workspaceName,
    databases,
    settings,
    loading,
    error,
    fetchDatabases,
    selectDatabase,
    updateSetting,
    connectNotion,
    disconnectNotion,
  } = useNotion();

  useEffect(() => {
    if (isConnected && databases.length === 0) {
      fetchDatabases();
    }
  }, [isConnected, databases.length, fetchDatabases]);

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.pageTitle}>⚙️ 設定</Text>

        {/* Notion connection */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Notion 連携</Text>
          {isConnected ? (
            <View style={styles.connectedBanner}>
              <Text style={styles.connectedText}>
                ✅ {workspaceName || 'Notion'} に接続中
              </Text>
              <TouchableOpacity onPress={disconnectNotion}>
                <Text style={styles.disconnectText}>切断</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity style={styles.connectButton} onPress={connectNotion}>
              <Text style={styles.connectButtonText}>Notionと接続する</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Database selection */}
        {isConnected && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>保存先データベース</Text>
              <TouchableOpacity onPress={fetchDatabases}>
                <Text style={styles.refreshText}>更新</Text>
              </TouchableOpacity>
            </View>
            {loading ? (
              <ActivityIndicator color={Colors.blue} />
            ) : error ? (
              <Text style={styles.errorText}>{error}</Text>
            ) : (
              databases.map((db) => (
                <NotionCard
                  key={db.id}
                  database={db}
                  isSelected={db.id === settings.defaultDbId}
                  onSelect={selectDatabase}
                />
              ))
            )}
          </View>
        )}

        {/* AI settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>AI 処理</Text>
          <View style={styles.row}>
            <View style={styles.rowLabel}>
              <Text style={styles.rowTitle}>AI要約</Text>
              <Text style={styles.rowSubtitle}>文字起こしをClaudeで要約</Text>
            </View>
            <Switch
              value={settings.enableAISummary}
              onValueChange={(v) => updateSetting('enableAISummary', v)}
              trackColor={{ true: Colors.blue }}
            />
          </View>
          <View style={styles.row}>
            <View style={styles.rowLabel}>
              <Text style={styles.rowTitle}>自動タグ</Text>
              <Text style={styles.rowSubtitle}>カテゴリとタグを自動生成</Text>
            </View>
            <Switch
              value={settings.enableAutoTag}
              onValueChange={(v) => updateSetting('enableAutoTag', v)}
              trackColor={{ true: Colors.blue }}
            />
          </View>
        </View>

        {/* Shortcut guide */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>起動設定</Text>
          <View style={styles.guideCard}>
            <Text style={styles.guideTitle}>背面タップで起動する方法</Text>
            <Text style={styles.guideStep}>
              1. iPhoneの「ショートカット」アプリを開く
            </Text>
            <Text style={styles.guideStep}>
              2. 「URLを開く」アクションを追加
            </Text>
            <Text style={styles.guideStep}>
              3. URL: <Text style={styles.guideCode}>voicelog://record</Text> を設定
            </Text>
            <Text style={styles.guideStep}>
              4. 設定 → アクセシビリティ → タッチ → 背面タップ に割り当て
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
  scroll: {
    padding: Spacing.base,
    paddingBottom: Spacing.xxxl,
  },
  pageTitle: {
    color: Colors.text,
    fontSize: FontSize.xl,
    fontWeight: '700',
    marginBottom: Spacing.xl,
  },
  section: {
    marginBottom: Spacing.xl,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  sectionTitle: {
    color: Colors.textDim,
    fontSize: FontSize.xs,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: Spacing.sm,
  },
  connectedBanner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.greenBg,
    borderRadius: Radius.md,
    padding: Spacing.md,
  },
  connectedText: {
    color: Colors.green,
    fontSize: FontSize.base,
  },
  disconnectText: {
    color: Colors.red,
    fontSize: FontSize.sm,
  },
  connectButton: {
    backgroundColor: Colors.blue,
    borderRadius: Radius.md,
    padding: Spacing.md,
    alignItems: 'center',
  },
  connectButtonText: {
    color: 'white',
    fontSize: FontSize.base,
    fontWeight: '600',
  },
  refreshText: {
    color: Colors.blue,
    fontSize: FontSize.sm,
  },
  errorText: {
    color: Colors.red,
    fontSize: FontSize.sm,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: Colors.bgSecondary,
  },
  rowLabel: {
    flex: 1,
    gap: 2,
  },
  rowTitle: {
    color: Colors.text,
    fontSize: FontSize.base,
  },
  rowSubtitle: {
    color: Colors.textDim,
    fontSize: FontSize.xs,
  },
  guideCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    padding: Spacing.base,
    gap: Spacing.sm,
  },
  guideTitle: {
    color: Colors.text,
    fontSize: FontSize.base,
    fontWeight: '600',
    marginBottom: Spacing.xs,
  },
  guideStep: {
    color: Colors.textMid,
    fontSize: FontSize.sm,
    lineHeight: 20,
  },
  guideCode: {
    color: Colors.blue,
    fontFamily: 'monospace',
  },
});
