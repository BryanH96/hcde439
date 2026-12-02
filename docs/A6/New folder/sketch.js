
 // Store the p5.webserial connection to the Arduino.
let serialPort;

// Store the website's serial connection button.
let connectButton;

// Store the website's physical LED control button.
let ledButton;

// Store the latest 10-bit potentiometer reading.
let potentiometerValue = 0;

// Store whether the physical button is currently pressed.
let buttonDown = false;

// Store the last LED state requested by the website.
let ledOn = false;

function setup() {
  // Create a custom display area for the slider and sensor state.
  createCanvas(600, 320).parent('canvas-holder');

  // Use a clear, readable font for the interface.
  textFont('Arial');

  // Create a WebSerial object using the p5.webserial library.
  serialPort = createSerial();

  // Add a button that asks the user to select a serial port.
  connectButton = createButton('Connect Arduino');

  // Place the connection button in the webpage's controls area.
  connectButton.parent('controls');

  // Open the serial port only after the user clicks Connect.
  connectButton.mousePressed(connectArduino);

  // Add a separate button that controls the physical LED.
  ledButton = createButton('Turn LED ON');

  // Place the LED button next to the Connect button.
  ledButton.parent('controls');

  // Send a new LED command when the user clicks the button.
  ledButton.mousePressed(toggleLed);
}

function draw() {
  // Process incoming readings when a WebSerial port is open.
  if (serialPort && serialPort.opened()) {
    // Read a complete comma-separated data line from Arduino.
    let record = serialPort.readUntil('\n');

    // Process all complete lines received since the previous frame.
    while (record.length > 0) {
      // Split the sensor value and button status at the comma.
      let fields = record.trim().split(',');

      // Ignore any incomplete or unexpected lines.
      if (fields.length === 2) {
        // Convert the transmitted potentiometer value into a number.
        let incomingPot = Number(fields[0]);

        // Convert the transmitted button state into a number.
        let incomingButton = Number(fields[1]);

        // Only accept numbers within the expected Arduino ranges.
        if (Number.isInteger(incomingPot) && incomingPot >= 0 && incomingPot <= 1023 && (incomingButton === 0 || incomingButton === 1)) {
          // Update the displayed potentiometer value.
          potentiometerValue = incomingPot;

          // Change the page state based on the physical button.
          buttonDown = incomingButton === 1;
        }
      }

      // Attempt to read the next complete sensor record.
      record = serialPort.readUntil('\n');
    }
  }

  // Change the background when the physical button is pressed.
  background(buttonDown ? '#184B58' : '#192537');

  // Draw the webpage title.
  fill('#FFFFFF');

  // Use a large title font.
  textSize(25);

  // Draw the project name.
  text('Physical Slider Controller', 35, 50);

  // Show whether the Arduino is connected.
  textSize(14);

  // Draw the connection status near the title.
  text(serialPort && serialPort.opened() ? 'Arduino connected' : 'Not connected', 35, 78);

  // Draw the slider's inactive track.
  noStroke();

  // Use a muted color for the track.
  fill('#506A7A');

  // Draw a horizontal track from x = 60 to x = 540.
  rect(60, 127, 480, 14, 7);

  // Map the 0–1023 sensor reading into an on-screen x-coordinate.
  let sliderX = map(potentiometerValue, 0, 1023, 60, 540);

  // Set the filled part of the slider to cyan.
  fill('#55E0CB');

  // Show how far the physical potentiometer has moved.
  rect(60, 127, sliderX - 60, 14, 7);

  // Set the slider thumb color to white.
  fill('#FFFFFF');

  // Draw the moving slider thumb.
  circle(sliderX, 134, 30);

  // Draw the numeric potentiometer reading below the slider.
  textSize(17);

  // Display the ADC value and the possible ADC range.
  text('Potentiometer: ' + potentiometerValue + ' / 1023', 60, 195);

  // Indicate when the physical button is pressed.
  text('Physical button: ' + (buttonDown ? 'PRESSED' : 'RELEASED'), 60, 237);

  // Show the current LED command selected on the webpage.
  text('LED command: ' + (ledOn ? 'ON' : 'OFF'), 60, 276);
}

function connectArduino() {
  // Check whether the browser supports WebSerial.
  if (!navigator.serial) {
    // Explain that a compatible browser and secure page are required.
    alert('WebSerial requires a compatible browser such as desktop Chrome or Edge over HTTPS or localhost.');

    // Stop because no serial connection can be made.
    return;
  }

  // Open the user's selected Arduino port at the firmware baud rate.
  serialPort.open(9600);
}

function toggleLed() {
  // Do not attempt to transmit if the Arduino is not connected.
  if (!serialPort || !serialPort.opened()) {
    // Leave the function without changing the LED state.
    return;
  }

  // Reverse the state requested for the physical LED.
  ledOn = !ledOn;

  // Send ASCII H for on or L for off through WebSerial.
  serialPort.print(ledOn ? 'H' : 'L');

  // Update the website button to show the next available action.
  ledButton.html(ledOn ? 'Turn LED OFF' : 'Turn LED ON');
}

function keyPressed() {
  // Also allow the spacebar to control the physical LED.
  if (key === ' ') {
    // Send the same command as the on-screen LED button.
    toggleLed();

    // Prevent the spacebar from scrolling the page.
    return false;
  }
}
