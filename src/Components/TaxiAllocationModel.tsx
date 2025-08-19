import React from 'react';
import { Modal } from 'react-native';
import DriverAllocatedCard from '../screens/Taxi/component/DriverAllocatedCard';

interface TaxiAllocationModelProps {
  visible: boolean;
  onClose: () => void;
  onAccept: (rideID?: string) => void; // This will receive the handler from App.tsx
  rideID?: string;
}

const TaxiAllocationModel: React.FC<TaxiAllocationModelProps> = ({
  visible,
  onClose,
  onAccept,
  rideID,
}) => {
  const handleAccept = () => {
    onAccept(rideID); // Pass the rideID back to App.tsx
  };

  return (
    <Modal
      hardwareAccelerated={true}
      animationType="slide"
      transparent={true}
      visible={visible}
      onRequestClose={onClose}
    >
      <DriverAllocatedCard
        rideID={rideID}
        onAccept={handleAccept} // This calls the function above
        onClose={onClose}
        navigation={undefined}
      />
    </Modal>
  );
};

export default TaxiAllocationModel;
