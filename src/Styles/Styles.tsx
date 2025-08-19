import { StyleSheet } from 'react-native';
import { MainFont } from '../data/data';

export const style = StyleSheet.create({
  main_Container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'white',
    flexDirection: 'column',
  },
});

export const BottomIconstyle = StyleSheet.create({
  main_Container: {
    fontSize: 14,
    color: '#333',
    fontFamily: MainFont,
  },
});

export const LoginTitleStyle = StyleSheet.create({
  main_Container: {
    fontSize: 16,
    color: '#333',
    textAlign: 'center',
    fontWeight: 'bold',
    fontFamily: MainFont,
  },
});

export const MenuTextStyle = StyleSheet.create({
  main_Container: {
    fontSize: 12,
    color: '#333',
    textAlign: 'center',
    fontFamily: MainFont,
  },
});

export const Loginstyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    alignItems: 'center',
    paddingHorizontal: 20,
    justifyContent: 'center',
  },
  headerContainer: {
    height: '20%',
    alignItems: 'center',
    width: '100%',
  },
  logo: {
    marginBottom: 20,
  },
  cardsContainer: {
    justifyContent: 'center',
  },
  cards: {
    width: '10%',
  },
  formContainer: {
    flex: 0.9,
    width: '100%',
    backgroundColor: 'white',
    borderRadius: 20,
    paddingHorizontal: 30,
    paddingVertical: 40,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 8,
    marginBottom: 30,
  },
  loginButtonContainer: {
    flexDirection: 'row',
    flex: 1,
    width: '80%',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 30,
    marginLeft: 20,
  },
  faceIdButton: {
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  roundButtonWrapper: {
    flex: 1,
  },
  troubleLink: {
    flex: 1,
    alignItems: 'center',
    fontFamily: 'NotoSerifGrantha-Regularn',
  },
  troubleText: {
    color: '#999',
    fontSize: 16,
    textDecorationLine: 'underline',
    fontFamily: MainFont,
  },
  signUpContainer: {
    alignItems: 'center',
  },
  signUpTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    fontFamily: MainFont,
  },
  signUpLink: {
    color: '#999',
    fontSize: 16,
    textDecorationLine: 'underline',
    fontFamily: MainFont,
  },
  closeButton: {
    //position: 'absolute',
    marginTop: 40,
    width: 50,
    height: 50,
    backgroundColor: '#333',
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButtonText: {
    color: 'white',
    fontSize: 20,
    fontWeight: 'bold',
    fontFamily: MainFont,
  },
  mainMenuText: {
    width: '100%',
    color: 'black',
    fontSize: 18,
    textAlign: 'left',
    marginLeft: 10,
    fontWeight: 'bold',
    fontFamily: 'ABC Arizona Flare Variable Unlicensed Trial',
    marginTop: 10,
  },
});

export const CardText = StyleSheet.create({
  main_Container: {
    color: 'gray',
    fontSize: 12,
    textAlign: 'left',
    fontFamily: MainFont,
    fontWeight: 'bold',
  },
});

export const CardValue = StyleSheet.create({
  main_Container: {
    color: 'black',
    fontSize: 22,
    textAlign: 'left',

    fontFamily: 'NotoSerifGrantha-Regular',
    fontWeight: 'bold',
  },
});
