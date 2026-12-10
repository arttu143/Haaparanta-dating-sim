import os
from pathlib import Path
#Importing methods from sibling modules
#Importing the pickle library
import pickle
from werkzeug.utils import secure_filename

# Store saves outside PeliProto so the static-file route cannot expose them.
PROJECT_ROOT = Path(__file__).resolve().parent.parent
# Allow Render persistent disks to override the default instance directory.
SAVE_DIR = Path(os.environ.get("PLAYER_SAVE_DIR", PROJECT_ROOT / "instance" / "saves"))


def _save_path(file_name):
    # Convert the supplied name to a safe filename before using it on disk.
    safe_name = secure_filename(file_name)
    # Reject names that produce no usable filename.
    if not safe_name:
        raise ValueError("Player name cannot be used as a save filename.")
    # Keep every player save inside the configured save directory.
    return SAVE_DIR / f"{safe_name}.pkl"

#Initiates the Player class
class Player:
    def __init__(self, name, inventory, currentRoom, health, money):
        self.name = name
        self.inventory = []
        self.currentRoom = "Helsinki"
        self.health = health
        self.money = money
        self.outcomes = {}
        self.batDropped = False

    #Save the player data using pickle
    def saveData(self):
        # Create the private save directory before attempting to write the save.
        savepath = _save_path(self.name)
        savepath.parent.mkdir(parents=True, exist_ok=True)
        # Collect the values that are persisted for this player.
        data = {
            "Player": self.name,
            "Items": self.inventory,
            "Room": self.currentRoom,
            "HP": self.health,
            "Money": self.money,
            "Outcomes": self.outcomes,
            "BatDropped": self.batDropped
        }
        # Write the player data and let storage errors reach the caller.
        with savepath.open("wb") as saveFile:
            pickle.dump(data, saveFile, protocol=pickle.HIGHEST_PROTOCOL)

    #Load the player data using pickle
    def loadData(self, fileName):
        try:
            # Resolve the save using the same private directory as saveData.
            loadpath = _save_path(fileName)
            #Load the data from the save file and returns the data as "loadFile"
            with loadpath.open("rb") as saveFile:
                self.loadFile = pickle.load(saveFile)
            #Inform the player the file has been loaded and set the player variables to variables from the loaded file
            print(f"File {fileName} loaded!")
            self.name = self.loadFile["Player"]
            self.inventory = self.loadFile["Items"]
            self.currentRoom = self.loadFile["Room"]
            self.health = self.loadFile["HP"]
            self.money = self.loadFile["Money"]
            self.outcomes = self.loadFile.get("Outcomes", {})
            self.batDropped = self.loadFile.get("BatDropped", False)
            return self.loadFile
        #Error handling if file does not exist, or if there is another error
        except FileNotFoundError:
            print("File not found!")
        except IOError:
            print("There was an error processing the file!")

    #Delete the selected player data
    def deleteData(self, fileName):
        # Resolve the save using the same private directory as saveData.
        filePath = _save_path(fileName)
        try:
            #Check if the selected file exists and remove it if it does
            if os.path.exists(filePath):
                os.remove(filePath)
                print("Player data removed!")
        except FileNotFoundError:
            print("File not found!")

p = Player("", [], "Helsinki", 100, 0)

def createPlayer(name, inventory, currentRoom, health, money):
    global p
    p = Player(name, inventory, currentRoom, health, money)