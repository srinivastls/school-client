import React, { useEffect } from "react";
import {
  ActivityIndicator,
  View,
} from "react-native";

import {
  NativeStackScreenProps,
} from "@react-navigation/native-stack";

import {
  useUserStore,
} from "../store";

import {
  RootStackParamList,
  RootStackScreenNames,
} from "../types";

import {
  Colors,
} from "../theme";
import { getAuthenticatedLandingRoute } from "../utils";


type Props = NativeStackScreenProps<
  RootStackParamList,
  RootStackScreenNames.SplashScreen
>;


const SplashScreen = ({
  navigation,
}: Props) => {

  const user = useUserStore(
    (state) => state.user
  );

  const accessToken = useUserStore(
    (state) => state.accessToken
  );

  const hasHydrated = useUserStore(
    (state) => state.hasHydrated
  );


  useEffect(() => {

    if (!hasHydrated) {
      return;
    }


    if (
      user &&
      accessToken
    ) {


      navigation.reset({

        index: 0,

        routes: [
          {
            name: getAuthenticatedLandingRoute(
              user.mustChangePassword === true,
              {
                passwordChange: RootStackScreenNames.ChangePassword,
                home: RootStackScreenNames.Home,
              }
            ),
          },
        ],

      });

      return;
    }


    navigation.reset({

      index: 0,

      routes: [
        {
          name:
            RootStackScreenNames.Login,
        },
      ],

    });

  }, [
    hasHydrated,
    user,
    accessToken,
    navigation,
  ]);


  return (

    <View
      style={{
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor:
          Colors.background,
      }}
    >

      <ActivityIndicator
        size="large"
        color={
          Colors.brandPrimary
        }
      />

    </View>

  );
};


export {
  SplashScreen,
};