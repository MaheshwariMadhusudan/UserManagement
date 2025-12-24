import React from 'react';
import {StyleSheet, Text, View} from 'react-native';

import {Button} from '../../components';
import {colors} from '../../theme/colors';

type Props = {
  visible: boolean;
  onContinue: () => void;
  onGoBack: () => void;
};

const ContinueEditingConfirmationModal = ({
  visible,
  onContinue,
  onGoBack,
}: Props) => {
  if (!visible) {
    return null;
  }

  return (
    <View style={styles.modalOverlay}>
      <View style={styles.modalCard}>
        <Text style={styles.modalTitle}>Unsaved changes</Text>
        <Text style={styles.modalBody}>
          The changes you have made are not saved. Do you want to go back or
          continue editing?
        </Text>
        <View style={styles.modalActions}>
          <Button title="Continue editing" onPress={onContinue} />
          <Button title="Go back" onPress={onGoBack} variant="secondary" />
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.overlay,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalCard: {
    width: '100%',
    backgroundColor: colors.background,
    borderRadius: 16,
    padding: 18,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 6,
  },
  modalBody: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 16,
  },
  modalActions: {
    gap: 10,
  },
});

export default ContinueEditingConfirmationModal;
