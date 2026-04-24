import React, {PureComponent} from 'react';
import {View, Text, StyleSheet, TouchableOpacity} from 'react-native';
import PropTypes from 'prop-types';
import {Fonts} from '../../../../assets/Fonts/Fonts';
import {Colors} from '../../../../Global/Theme/Colors';

export default class BaseModal extends PureComponent {
  renderConfirmBtns = () => {
    const {confirmPress, cancelPress} = this.props;
    return (
      <>
        <TouchableOpacity style={styles.confirmBtnView} onPress={confirmPress}>
          <Text style={[styles.confirmBtnFont]}>Confirm</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.cancelBtnView} onPress={cancelPress}>
          <Text style={[styles.cancelBtnFont]}>Cancel</Text>
        </TouchableOpacity>
      </>
    );
  };

  renderNotifyBtns = () => {
    const {cancelPress} = this.props;
    return (
      <>
        <TouchableOpacity style={styles.confirmBtnView} onPress={cancelPress}>
          <Text style={[styles.confirmBtnFont]}>GOT IT</Text>
        </TouchableOpacity>
      </>
    );
  };

  renderBtns = () => {
    const {modalType} = this.props;
    if (modalType === 'Confirmation') {
      return this.renderConfirmBtns();
    }
    return this.renderNotifyBtns();
  };

  render() {
    const {title, description, content} = this.props;
    return (
      <View>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.description}>{description}</Text>

        {content}
        {this.renderBtns()}
      </View>
    );
  }
}

const styles = StyleSheet.create({
  title: {
    color: '#000000',
    fontSize: 17,
    fontWeight: 'bold',
    alignSelf: 'center',
    textAlign: 'center',
  },
  description: {
    color: '#000000',
    fontFamily: Fonts.semiBold,
    fontSize: 12,
    lineHeight: 22,
    marginTop: 28,
  },
  confirmBtnView: {
    width: '80%',
    height: 44,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#000000',
    borderRadius: 27,
    marginTop: 30,
  },
  confirmBtnFont: {
    color: Colors.WHITE,
    fontSize: 16,
  },
  cancelBtnView: {
    alignSelf: 'center',
    marginTop: 10,
  },
  cancelBtnFont: {
    color: 'grey',
    fontSize: 16,
  },
});

BaseModal.propTypes = {
  title: PropTypes.string.isRequired,
  description: PropTypes.string.isRequired,
  content: PropTypes.element,
  modalType: PropTypes.string.isRequired,
  confirmPress: PropTypes.func,
  cancelPress: PropTypes.func,
};

BaseModal.defaultProps = {
  content: null,
  confirmPress: () => null,
  cancelPress: () => null,
};
