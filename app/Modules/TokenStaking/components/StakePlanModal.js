import React from 'react';
import {Modal, Pressable, Text, TouchableOpacity, View} from 'react-native';
import {useTranslation} from 'react-i18next';
import Icon, {AppIcons} from '../../../Global/Components/AppIcons';
import {useDirection} from '../../../localization/DirectionProvider';
import {stakingStyles as s, STAKING_COLORS} from '../theme/stakingTheme';

const formatPlanLabel = (plan, t) => {
  if (plan?.isBundle || plan?.flexible || plan?.durationYears === 0) {
    return t('tokenStaking.api.bundlePlan');
  }
  if (plan?.durationYears) {
    return t('tokenStaking.api.yearsLock', {count: plan.durationYears});
  }
  if (plan?.months) {
    return `${plan.months} ${t('tokenStaking.months')}`;
  }
  return t('tokenStaking.planLabel');
};

const StakePlanModal = ({visible, plans, selectedPlanType, onSelect, onClose}) => {
  const {t} = useTranslation();
  const {rowDirection, textAlign} = useDirection();

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={s.modalOverlay} onPress={onClose}>
        <Pressable style={s.modalSheet} onPress={e => e.stopPropagation()}>
          <Text style={[s.modalTitle, {textAlign}]}>
            {t('tokenStaking.choosePlan')}
          </Text>
          {(plans || []).map(plan => {
            const isActive = plan.planType === selectedPlanType;
            return (
              <TouchableOpacity
                key={plan.planType}
                activeOpacity={0.85}
                style={[
                  s.modalRow,
                  {flexDirection: rowDirection},
                  isActive && s.modalRowActive,
                ]}
                onPress={() => {
                  onSelect(plan.planType);
                  onClose();
                }}>
                <View style={{flexDirection: rowDirection, alignItems: 'center', flex: 1}}>
                  <View style={s.inputIcon}>
                    <Icon
                      type={AppIcons.Feather}
                      name="clock"
                      size={14}
                      color={STAKING_COLORS.primary}
                    />
                  </View>
                  <View>
                    <Text style={[s.dropdownText, {textAlign}]}>
                      {formatPlanLabel(plan, t)} · {plan.apyLabel} APY
                    </Text>
                  </View>
                </View>
                {isActive ? (
                  <Icon
                    type={AppIcons.Feather}
                    name="check"
                    size={16}
                    color={STAKING_COLORS.primary}
                  />
                ) : null}
              </TouchableOpacity>
            );
          })}
        </Pressable>
      </Pressable>
    </Modal>
  );
};

export default StakePlanModal;
