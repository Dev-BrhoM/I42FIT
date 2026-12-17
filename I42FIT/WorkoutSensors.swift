import CoreBluetooth
import Foundation

struct SensorDevice: Codable {
    let id: String
    let name: String
}

struct SensorState: Codable {
    var status = "sensorReady"
    var devices: [SensorDevice] = []
    var name: String?
    var cadence: Int?
    var cadenceAt: Double?
}

@MainActor
final class WorkoutSensors: NSObject, @preconcurrency CBCentralManagerDelegate, @preconcurrency CBPeripheralDelegate {
    private let heartService = CBUUID(string: "180D")
    private let heartMeasurement = CBUUID(string: "2A37")
    private let cadenceService = CBUUID(string: "1814")
    private let cadenceMeasurement = CBUUID(string: "2A53")
    private var central: CBCentralManager?
    private var peripherals: [UUID: CBPeripheral] = [:]
    private var device: CBPeripheral?
    private var pendingScan = false
    private var deadline: Task<Void, Never>?
    private(set) var state = SensorState()
    var onChange: (() -> Void)?
    var onHeartRate: ((Int) -> Void)?

    private var serviceIDs: [CBUUID] { [heartService, cadenceService] }

    func search() {
        guard device == nil else { return }
        pendingScan = true
        if let central {
            updateRadio(central)
        } else {
            setStatus("sensorStarting")
            central = CBCentralManager(delegate: self, queue: .main, options: [
                CBCentralManagerOptionShowPowerAlertKey: false,
            ])
        }
    }

    private func updateRadio(_ central: CBCentralManager) {
        switch central.state {
        case .poweredOn:
            if pendingScan { startScan(central) }
        case .unauthorized:
            clearConnection()
            setStatus("sensorDenied")
        case .unsupported:
            clearConnection()
            setStatus("sensorUnsupported")
        case .poweredOff:
            clearConnection()
            setStatus("sensorOff")
        default:
            setStatus("sensorStarting")
        }
    }

    private func startScan(_ central: CBCentralManager) {
        pendingScan = false
        stopScan(central)
        peripherals.removeAll()
        state.devices = []
        state.status = "sensorScanning"
        for peripheral in central.retrieveConnectedPeripherals(withServices: serviceIDs) {
            remember(peripheral, name: peripheral.name)
        }
        central.scanForPeripherals(withServices: serviceIDs)
        onChange?()
        deadline = Task { @MainActor [weak self] in
            do { try await Task.sleep(for: .seconds(12)) } catch { return }
            guard let self, self.state.status == "sensorScanning" else { return }
            self.central?.stopScan()
            self.setStatus(self.state.devices.isEmpty ? "sensorNone" : "sensorChoose")
        }
    }

    func select(_ id: String) {
        guard let uuid = UUID(uuidString: id), let central, central.state == .poweredOn,
              let peripheral = peripherals[uuid], device == nil else { return }
        stopScan(central)
        device = peripheral
        state.name = state.devices.first { $0.id == id }?.name
        state.devices = []
        peripherals = [uuid: peripheral]
        setStatus("sensorConnecting")
        peripheral.delegate = self
        central.connect(peripheral)
        deadline = Task { @MainActor [weak self] in
            do { try await Task.sleep(for: .seconds(15)) } catch { return }
            guard let self, self.state.status == "sensorConnecting" else { return }
            self.failConnection("sensorFailed")
        }
    }

    func disconnect() {
        failConnection("sensorDisconnected")
    }

    private func stopScan(_ central: CBCentralManager) {
        central.stopScan()
        deadline?.cancel()
        deadline = nil
    }

    private func clearConnection() {
        deadline?.cancel()
        deadline = nil
        device?.delegate = nil
        device = nil
        peripherals.removeAll()
        state.devices = []
        state.name = nil
        state.cadence = nil
        state.cadenceAt = nil
    }

    private func failConnection(_ status: String) {
        if let central {
            stopScan(central)
            if let device { central.cancelPeripheralConnection(device) }
        }
        pendingScan = false
        clearConnection()
        setStatus(status)
    }

    private func setStatus(_ status: String) {
        state.status = status
        onChange?()
    }

    private func remember(_ peripheral: CBPeripheral, name: String?) {
        guard peripherals[peripheral.identifier] == nil else { return }
        peripherals[peripheral.identifier] = peripheral
        state.devices.append(SensorDevice(id: peripheral.identifier.uuidString, name: name ?? peripheral.name ?? ""))
    }

    func centralManagerDidUpdateState(_ central: CBCentralManager) {
        updateRadio(central)
    }

    func centralManager(_ central: CBCentralManager, didDiscover peripheral: CBPeripheral,
                        advertisementData: [String: Any], rssi RSSI: NSNumber) {
        guard state.devices.count < 30, peripherals[peripheral.identifier] == nil else { return }
        remember(peripheral, name: advertisementData[CBAdvertisementDataLocalNameKey] as? String)
        onChange?()
    }

    func centralManager(_ central: CBCentralManager, didConnect peripheral: CBPeripheral) {
        guard device == peripheral else { return }
        peripheral.discoverServices(serviceIDs)
    }

    func centralManager(_ central: CBCentralManager, didFailToConnect peripheral: CBPeripheral, error: Error?) {
        if device == peripheral { failConnection("sensorFailed") }
    }

    func centralManager(_ central: CBCentralManager, didDisconnectPeripheral peripheral: CBPeripheral, error: Error?) {
        if device == peripheral {
            clearConnection()
            setStatus("sensorDisconnected")
        }
    }

    func peripheral(_ peripheral: CBPeripheral, didDiscoverServices error: Error?) {
        guard device == peripheral else { return }
        guard error == nil, let services = peripheral.services, !services.isEmpty else {
            failConnection("sensorFailed")
            return
        }
        for service in services {
            let id = service.uuid == heartService ? heartMeasurement : cadenceMeasurement
            peripheral.discoverCharacteristics([id], for: service)
        }
    }

    func peripheral(_ peripheral: CBPeripheral, didDiscoverCharacteristicsFor service: CBService, error: Error?) {
        guard device == peripheral, error == nil else { return }
        for measurement in service.characteristics ?? [] where measurement.properties.contains(.notify) {
            peripheral.setNotifyValue(true, for: measurement)
        }
    }

    func peripheral(_ peripheral: CBPeripheral, didUpdateNotificationStateFor characteristic: CBCharacteristic, error: Error?) {
        guard device == peripheral, error == nil, characteristic.isNotifying else { return }
        if state.status != "sensorConnected" {
            deadline?.cancel()
            deadline = nil
            setStatus("sensorConnected")
        }
    }

    func peripheral(_ peripheral: CBPeripheral, didUpdateValueFor characteristic: CBCharacteristic, error: Error?) {
        guard device == peripheral, error == nil, let value = characteristic.value else { return }
        if characteristic.uuid == heartMeasurement, let rate = Self.heartRate(from: value) {
            onHeartRate?(rate)
        } else if characteristic.uuid == cadenceMeasurement, value.count >= 4 {
            state.cadence = Int(value[value.startIndex + 3])
            state.cadenceAt = Date().timeIntervalSince1970 * 1000
            onChange?()
        }
    }

    nonisolated static func heartRate(from value: Data) -> Int? {
        guard value.count >= 2 else { return nil }
        let bytes = Array(value.prefix(3))
        let flags = bytes[0]
        if flags & 0b110 == 0b100 { return nil }
        let rate: Int
        if flags & 1 == 1 {
            guard bytes.count == 3 else { return nil }
            rate = Int(bytes[1]) | (Int(bytes[2]) << 8)
        } else {
            rate = Int(bytes[1])
        }
        return (25...250).contains(rate) ? rate : nil
    }
}
