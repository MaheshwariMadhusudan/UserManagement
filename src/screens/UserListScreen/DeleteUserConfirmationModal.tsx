import React from 'react';
import {StyleSheet, Text, View} from 'react-native';

import {Button} from '../../components';
import {colors} from '../../theme/colors';

type Props = {
  visible: boolean;
  onCancel: () => void;
  onConfirm: () => void;
};

const DeleteUserConfirmationModal = ({visible, onCancel, onConfirm}: Props) => {
  if (!visible) {
    return null;
  }

  return (
    <View style={styles.modalOverlay}>
      <View style={styles.modalCard}>
        <Text style={styles.modalTitle}>
          Are you sure you want to delete the user?
        </Text>
        <View style={styles.modalActions}>
          <Button title="Cancel" onPress={onCancel} />
          <Button
            title="Yes, Delete"
            onPress={onConfirm}
            variant="secondary"
            style={styles.modalSecondary}
          />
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
    marginBottom: 16,
  },
  modalActions: {
    gap: 10,
  },
  modalSecondary: {
    backgroundColor: colors.dangerBg,
  },
});

export default DeleteUserConfirmationModal;
