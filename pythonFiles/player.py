import os
from pathlib import Path
#Importing methods from sibling modules
from .room import assignNeighbors, livingRoom, Damaging, Healing, Money, rooms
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
        self.currentRoom = currentRoom
        self.health = health
        self.money = money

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
            return self.loadFile
        #Error handling if file does not exist, or if there is another error
        except FileNotFoundError:
            print("File not found!")
        except IOError:
            print("There was an error processing the file!")
            input("Press any key to continue...")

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

p = Player("", [], livingRoom, 100, 0)

def createPlayer(name, inventory, currentRoom, health, money):
    global p
    p = Player(name, inventory, currentRoom, health, money)

#Displays the player inventory
def showInventory():
    #Checks if the inventory is not empty
    if p.inventory:
        print("Items in inventory:\n")
        #Displays each item inside the player "inventory" in a neatly formatted way
        for item in p.inventory:
            if issubclass(type(item), Damaging) or issubclass(type(item), Healing):
                print(f"- {item.name.title()}\nUses: {item.uses}\n")
        if p.money > 0:
            print(f"Amount of money: {p.money} €\n")
    #Displays a message informing the player that their inventory is empty
    else:
        print("The inventory is empty!")

def pickUp():
    print(f"{p.currentRoom.name}\n")
    #Checks if the room is not empty
    if p.currentRoom.items:
        #Displays each item inside the list "items" in a neatly formatted way
        for item in p.currentRoom.items:
            if issubclass(type(item), Damaging) or issubclass(type(item), Healing):
                print(f"- {item.name.title()}")
            elif issubclass(type(item), Money):
                print(f"Money: {item.amount} €")
        print('\nInput "q" to go back.')
        pickUpItem = input("or input item name to pick up: ")
        #Add the player input as an item to their inventory, if it is found in the room
        for item in p.currentRoom.items:
            #Check if the item is already in the player's inventory
            if item not in p.inventory:
                #Check if item is of class "Damaging" or "Healing"
                if issubclass(type(item), Damaging) or issubclass(type(item), Healing):
                    if pickUpItem.strip().casefold() == item.name.strip().casefold():
                        #Add the item to the player's inventory
                        p.inventory.append(item)
                        #Remove the item from the current room's items list
                        p.currentRoom.items.remove(item)
                        p.saveData()
                        print("Item added to inventory!\n")
                        pickUpItem = ""
                        input('Press any key to continue...')
                #If neither is true and the player input is "money" add the amount of money in the room to the player's total money and remove the item object "Money" from the current room
                elif pickUpItem.strip().casefold() == "money":
                    p.money += item.amount
                    p.currentRoom.items.remove(item)
                    p.saveData()
                    if item.cleanliness == "clean":
                        print("Money added to inventory!\n")
                    elif item.cleanliness == "dirty":
                        print("Money added to inventory!\n You monster... \n")
                    pickUpItem = ""
                    input('Press any key to continue...')
            else:
                #Add the uses of the new item to the item already in the player inventory to avoid overlap
                for instance in p.inventory:
                    if pickUpItem.strip().casefold() == instance.name.strip().casefold():
                        instance.uses += item.uses
                #Remove the item from the current room's items list
                p.currentRoom.items.remove(item)
                p.saveData()
                print("Item added to inventory!\n")
                pickUpItem = ""
                input('Press any key to continue...')
    #If the room is empty, display a message notifying the player of this
    else:
        print("The room is empty!\n")
        input('Press any key to continue...')

#Display "use" menu for the player to use items
def use():
    use = ""
    #While loop to continue running while player input is something else than "q"
    while use.strip().casefold() != "q":
        #Check if the player's inventory is empty
        if p.inventory:
            pass
            #Print all items in the player's inventory
            print("Available items: \n")
            for item in p.inventory:
                print(f"- {item.name.title()}\nUses: {item.uses}\n")
            print('\nInput "q" to go back.')
            use = input("or input the item to be used: ")
            #For loop to check if player input exists in the player inventory
            for item in p.inventory:
                #Check if the item is found in the player inventory
                if use.strip().casefold() == item.name.strip().casefold():
                    #Check if the item has any uses left
                    if item.uses > 0:
                        #Check what class the "item" is
                        if issubclass(type(item), Damaging):
                            #Check if there are enemies in the current room and damage the enemy if one is present in the current room
                            if p.currentRoom.enemies:
                                for enemy in p.currentRoom.enemies:
                                    try:
                                        #Call the Enemy.takeDmg() function to calculate damage dealt
                                        enemy.takeDmg(item)
                                        item.uses -= 1
                                        p.saveData()
                                        use = "q"
                                    except OSError:
                                        pass
                            #Informs the player if there is no enemies in the room
                            else:
                                print("There are no enemies in the current room!")
                                input("Press any key to continue...")
                                use = "q"
                        #Check what class the "item" is
                        elif issubclass(type(item), Healing):
                            #Heals the player for the amount that the used item heals
                            p.health += item.healing
                            print(f"You healed for {item.healing} hp, your current health is {p.health}!")
                            input("Press any key to continue...")
                            item.uses -= 1
                            p.saveData()
                            use = "q"

                #Remove item from player inventory, if it's uses is 0
                if item.uses == 0:
                    print("Item is out of uses and is destroyed!")
                    p.inventory.remove(item)
                    p.saveData()
                    input("Press any key to continue...")
        #Inform the player that they have no usable items
        else:
            print("There are no usable items!")
            input("\nPress any key to continue...")
            break

#Display "move" menu for the player 
def move():
    directionToMove = ""
    #While loop to ask player for their movement input
    while directionToMove != "q":
        directionToMove = input('Input "q" or "quit" to go back \nor input the direction to move to ("up" (u), "down" (d), "left" (l), "right") (r): ')

        #Checks if the movement input is possible
        if directionToMove.strip().casefold() in p.currentRoom.neighbors:
            #Change the player's current room to wanted room
            p.currentRoom = p.currentRoom.neighbors[directionToMove.strip().casefold()]
            p.saveData()
            break

        #Breaks out of the loop if player input is either "quit" or "q"
        elif directionToMove.strip().casefold() == "quit" or directionToMove.strip().casefold() == "q":
            break

        #Inform player that the direction is not possible
        else:
            directionToMove = ""
            print("Direction not available!")
            input("Press any key to continue...")